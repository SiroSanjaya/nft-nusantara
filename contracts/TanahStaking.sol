// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TanahStaking
 * @notice Staking contract for TANAH NFT platform — stake ETH and earn rewards
 * @dev Deploy to Sepolia testnet. After deployment, update STAKING_CONTRACT_ADDRESS in src/lib/contracts.ts
 *
 * DEPLOYMENT INSTRUCTIONS:
 * 1. Go to https://remix.ethereum.org
 * 2. Create new file, paste this code
 * 3. Compile with Solidity 0.8.20+
 * 4. Deploy to Sepolia (Injected Provider - MetaMask)
 * 5. Fund the contract with some ETH for rewards
 * 6. Copy deployed contract address → paste in src/lib/contracts.ts
 */
contract TanahStaking {
    struct Pool {
        string name;
        uint256 apy; // basis points (4500 = 45%)
        uint256 lockDuration; // seconds
        uint256 totalStaked;
        bool active;
    }

    struct Stake {
        uint256 amount;
        uint256 poolId;
        uint256 stakedAt;
        uint256 lockUntil;
        bool claimed;
    }

    address public owner;
    Pool[] public pools;
    mapping(address => Stake[]) public userStakes;

    event PoolCreated(uint256 indexed poolId, string name, uint256 apy, uint256 lockDuration);
    event Staked(address indexed user, uint256 indexed poolId, uint256 amount, uint256 lockUntil);
    event Unstaked(address indexed user, uint256 indexed stakeIndex, uint256 amount, uint256 reward);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;

        // Create default pools
        pools.push(Pool("Kolam Terakota", 4520, 30 days, 0, true));
        pools.push(Pool("Kolam Andesit", 2870, 90 days, 0, true));
        pools.push(Pool("Kolam Emas", 12050, 180 days, 0, true));
        pools.push(Pool("Kolam Genesis", 1500, 7 days, 0, true));
    }

    function createPool(string memory name, uint256 apy, uint256 lockDuration) external onlyOwner {
        pools.push(Pool(name, apy, lockDuration, 0, true));
        emit PoolCreated(pools.length - 1, name, apy, lockDuration);
    }

    function stake(uint256 poolId) external payable {
        require(poolId < pools.length, "Invalid pool");
        require(pools[poolId].active, "Pool inactive");
        require(msg.value > 0, "Must stake > 0");

        uint256 lockUntil = block.timestamp + pools[poolId].lockDuration;
        userStakes[msg.sender].push(Stake(msg.value, poolId, block.timestamp, lockUntil, false));
        pools[poolId].totalStaked += msg.value;

        emit Staked(msg.sender, poolId, msg.value, lockUntil);
    }

    function unstake(uint256 stakeIndex) external {
        require(stakeIndex < userStakes[msg.sender].length, "Invalid index");
        Stake storage s = userStakes[msg.sender][stakeIndex];
        require(!s.claimed, "Already claimed");
        require(block.timestamp >= s.lockUntil, "Still locked");

        s.claimed = true;
        pools[s.poolId].totalStaked -= s.amount;

        // Calculate reward: amount * apy * duration / (365 days * 10000)
        uint256 duration = block.timestamp - s.stakedAt;
        uint256 reward = (s.amount * pools[s.poolId].apy * duration) / (365 days * 10000);
        uint256 total = s.amount + reward;

        (bool sent, ) = payable(msg.sender).call{value: total}("");
        require(sent, "Transfer failed");

        emit Unstaked(msg.sender, stakeIndex, s.amount, reward);
    }

    function getPoolCount() external view returns (uint256) {
        return pools.length;
    }

    function getUserStakes(address user) external view returns (Stake[] memory) {
        return userStakes[user];
    }

    function getPendingReward(address user, uint256 stakeIndex) external view returns (uint256) {
        Stake memory s = userStakes[user][stakeIndex];
        if (s.claimed) return 0;
        uint256 duration = block.timestamp - s.stakedAt;
        return (s.amount * pools[s.poolId].apy * duration) / (365 days * 10000);
    }

    // Fund contract for rewards
    receive() external payable {}

    function withdraw() external onlyOwner {
        (bool sent, ) = payable(owner).call{value: address(this).balance}("");
        require(sent, "Withdraw failed");
    }
}
