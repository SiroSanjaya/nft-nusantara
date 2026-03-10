import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { sepolia } from "wagmi/chains";

export const config = getDefaultConfig({
  appName: "TANAH NFT",
  projectId: "demo_project_id_replace_me",
  chains: [sepolia],
});
