import { quietNetwork, readNetwork } from "./network";

export const network = $state(quietNetwork());

/** Without a connection, the network is simply quiet. */
export async function checkNetwork() {
  try {
    const response = await fetch("./network.json", { cache: "no-cache" });
    if (response.ok) Object.assign(network, readNetwork(await response.json(), Date.now()));
  } catch {
    // Keep what is already known.
  }
}
