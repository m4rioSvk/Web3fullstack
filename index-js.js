import {createWalletClient, custom, createPublicClient, parseEther, defineChain, formatEther} from "https://esm.sh/viem";
import { mainnet } from "https://esm.sh/viem/chains";
import { contractAddress, abi } from "./constants-js.js";


const connectButton = document.getElementById('connectButton');
const fundButton = document.getElementById("fundButton");
const ethAmountInput = document.getElementById("ethAmount");
const balanceButton = document.getElementById("balanceButton");
const withdrawButton = document.getElementById("withdrawButton");
const getFundersButton = document.getElementById("getFundersButton");


let walletClient;
let publicClient;
// let contractAddress = contractAddress;

console.log(window.ethereum);

async function getCurrentChain(client) {
    if (!client) {
    console.error("getCurrentChain: wallet client is undefined");
    return null;
  }

  const chainId = await client.getChainId()
  const currentChain = defineChain({
    id: chainId,
    name: "Anvil",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: {
      default: {
        http: ["http://localhost:8545"],
      },
    },
  })
  return currentChain
}

async function connect() {
    if (typeof window.ethereum !== "undefined") {

        walletClient = createWalletClient({
            // chain: currentChain,
            transport: custom(window.ethereum),
        });

        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        // console.log('Connected account:', accounts[0]);
        connectButton.innerHTML = "Connected!";

    } else {
        connectButton.innerHTML = "Please install MetaMask";
    }
}

async function fund() {
    const ethAmount = ethAmountInput.value;
    console.log(`Funding with ${ethAmount} ETH`);
    
    if (typeof window.ethereum !== "undefined") {

        
        const currentChain = await getCurrentChain(walletClient);

        walletClient = createWalletClient({
            chain: currentChain,
            transport: custom(window.ethereum),
        });

        const [connectedAccount] = await walletClient.requestAddresses();
        
        publicClient = createPublicClient({
            chain: currentChain,
            transport: custom(window.ethereum),
        });

        console.log(parseEther(ethAmount));

        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: "fund",
            account: connectedAccount,
            chain:currentChain,
            value:parseEther(ethAmount),
        });
        const hash = await walletClient.writeContract(request);
        console.log(`Transaction hash: ${hash}`);
        console.log("Funding transaction sent");
    } else {
        connectButton.innerHTML = "Please install MetaMask";
    }

}

async function getBalance() {
     if (typeof window.ethereum !== "undefined") {
        publicClient = createPublicClient({
            transport: custom(window.ethereum),
        });
        const balance = await publicClient.getBalance({
            address: contractAddress,
        });
        console.log(`Contract balance: ${formatEther(balance)} ETH`);
    }
}

async function withdraw() {
    console.log("Attempting to withdraw funds...");

    if (typeof window.ethereum !== "undefined") {

        const currentChain = await getCurrentChain(walletClient);

        walletClient = createWalletClient({
            chain: currentChain,
            transport: custom(window.ethereum),
        });

        const [connectedAccount] = await walletClient.requestAddresses();

        publicClient = createPublicClient({
            chain: currentChain,
            transport: custom(window.ethereum),
        });

        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: "withdraw",
            account: connectedAccount,
            chain: currentChain,
    
        });
        
        const hash = await walletClient.writeContract(request);
        console.log(`Transaction hash: ${hash}`);
        console.log("Withdrawal transaction sent");
    } else {
        connectButton.innerHTML = "Please install MetaMask";
    }
}


 // Replace with your contract address

async function getAddressesAndValues() {

    if (typeof window.ethereum !== "undefined") {
        publicClient = createPublicClient({
            transport: custom(window.ethereum),
        });

        
        const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // Replace with your contract address
        const fundingAddress = "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc";
    
    // Replace with the address you want to check

           try {
            const amount = await publicClient.readContract({
                address: contractAddress,    
                abi: abi,
                functionName: "getAddressToAmountFunded",
                args: [fundingAddress],
            });
            console.log(`Amount funded by ${fundingAddress}: ${formatEther(amount)} ETH`);
        } catch (error) {
            console.error(`Error reading amount for ${fundingAddress}:`, error);
        }
    } else {
        connectButton.innerHTML = "Please install MetaMask";
    }
}

// 


   


connectButton.onclick = connect;
fundButton.onclick = fund;
balanceButton.onclick = getBalance;
withdrawButton.onclick = withdraw;
getFundersButton.onclick = getAddressesAndValues;
