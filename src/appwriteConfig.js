// src/appwriteConfig.js
import { Client, Account, Databases, Storage } from 'appwrite';

const client = new Client();

client
  .setEndpoint('https://[YOUR_ENDPOINT]/v1') // e.g., https://cloud.appwrite.io/v1 or your self-hosted URL
  .setProject('[YOUR_PROJECT_ID]');          // Replace with your project ID

const account = new Account(client);
const databases = new Databases(client);
const storage = new Storage(client);

export { client, account, databases, storage };
