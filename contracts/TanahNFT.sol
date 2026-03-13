// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TanahNFT
 * @notice ERC721 NFT contract for TANAH NFT marketplace
 * @dev Deploy to Sepolia testnet. After deployment, update NFT_CONTRACT_ADDRESS in src/lib/contracts.ts
 *
 * DEPLOYMENT INSTRUCTIONS:
 * 1. Go to https://remix.ethereum.org
 * 2. Create new file, paste this code
 * 3. Compile with Solidity 0.8.20+
 * 4. Deploy to Sepolia (Injected Provider - MetaMask)
 * 5. Copy deployed contract address → paste in src/lib/contracts.ts
 */
contract TanahNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;
    uint256 public mintFee = 0.001 ether;

    // Marketplace
    struct Listing {
        uint256 price;
        address seller;
        bool active;
    }

    mapping(uint256 => Listing) public listings;

    event Minted(address indexed to, uint256 indexed tokenId, string tokenURI);
    event Listed(uint256 indexed tokenId, uint256 price, address indexed seller);
    event Unlisted(uint256 indexed tokenId);
    event Bought(uint256 indexed tokenId, address indexed buyer, address indexed seller, uint256 price);

    constructor() ERC721("TANAH NFT", "TANAH") Ownable(msg.sender) {}

    // ─── Mint ───
    function mint(address to, string memory uri) external payable returns (uint256) {
        require(msg.value >= mintFee, "Insufficient mint fee");
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        emit Minted(to, tokenId, uri);
        return tokenId;
    }

    // ─── Marketplace ───
    function listForSale(uint256 tokenId, uint256 price) external {
        require(ownerOf(tokenId) == msg.sender, "Not owner");
        require(price > 0, "Price must be > 0");
        approve(address(this), tokenId);
        listings[tokenId] = Listing(price, msg.sender, true);
        emit Listed(tokenId, price, msg.sender);
    }

    function unlist(uint256 tokenId) external {
        require(listings[tokenId].seller == msg.sender, "Not seller");
        delete listings[tokenId];
        emit Unlisted(tokenId);
    }

    function buy(uint256 tokenId) external payable {
        Listing memory listing = listings[tokenId];
        require(listing.active, "Not listed");
        require(msg.value >= listing.price, "Insufficient payment");

        address seller = listing.seller;
        delete listings[tokenId];

        _transfer(seller, msg.sender, tokenId);

        // Pay seller
        (bool sent, ) = payable(seller).call{value: msg.value}("");
        require(sent, "Payment failed");

        emit Bought(tokenId, msg.sender, seller, msg.value);
    }

    // ─── Admin ───
    function setMintFee(uint256 fee) external onlyOwner {
        mintFee = fee;
    }

    function withdraw() external onlyOwner {
        (bool sent, ) = payable(owner()).call{value: address(this).balance}("");
        require(sent, "Withdraw failed");
    }

    function totalSupply() external view returns (uint256) {
        return _nextTokenId;
    }
}
