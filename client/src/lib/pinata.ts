import axios from "axios";

const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY;
const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;
const PINATA_GATEWAY = import.meta.env.VITE_PINATA_GATEWAY;

const pinataAxios = axios.create({
  baseURL: "https://api.pinata.cloud",
  headers: {
    Authorization: `Bearer ${PINATA_JWT}`,
  },
});

export interface PinataMetadata {
  name: string;
  keyvalues?: Record<string, string>;
}

export interface UploadResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}

/**
 * Upload JSON data to Pinata IPFS
 */
export async function uploadJSONToPinata(
  data: any,
  metadata?: PinataMetadata
): Promise<UploadResponse> {
  try {
    const response = await pinataAxios.post("/pinning/pinJSONToIPFS", {
      pinataContent: data,
      pinataMetadata: metadata || { name: "event-metadata" },
    });

    return response.data;
  } catch (error: any) {
    console.error("Pinata upload error:", error.response?.data || error.message);
    throw new Error(
      error.response?.data?.error || "Failed to upload to IPFS"
    );
  }
}

/**
 * Upload file to Pinata IPFS
 */
export async function uploadFileToPinata(
  file: File,
  metadata?: PinataMetadata
): Promise<UploadResponse> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    if (metadata) {
      formData.append("pinataMetadata", JSON.stringify(metadata));
    }

    const response = await pinataAxios.post(
      "/pinning/pinFileToIPFS",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.error("Pinata file upload error:", error.response?.data || error.message);
    throw new Error(
      error.response?.data?.error || "Failed to upload file to IPFS"
    );
  }
}

/**
 * Get IPFS gateway URL
 */
export function getIPFSUrl(hash: string): string {
  if (!hash) return "";
  
  // Remove ipfs:// prefix if present
  const cleanHash = hash.replace("ipfs://", "");
  
  return `https://${PINATA_GATEWAY}/ipfs/${cleanHash}`;
}

/**
 * Fetch JSON from IPFS
 */
export async function fetchFromIPFS<T = any>(hash: string): Promise<T> {
  try {
    const url = getIPFSUrl(hash);
    const response = await axios.get(url);
    return response.data;
  } catch (error: any) {
    console.error("IPFS fetch error:", error.message);
    throw new Error("Failed to fetch from IPFS");
  }
}
