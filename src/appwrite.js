import { Client, Databases, ID, Query } from "appwrite";

const databse_id = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const collection_id = import.meta.env.VITE_APPWRITE_COLLECTION_ID;  
const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT;
const project_id = import.meta.env.VITE_APPWRITE_PROJECT_ID;

const client = new Client()
  .setEndpoint(endpoint)
  .setProject(project_id);

const database = new Databases(client);

export const updateSearchCount = async (searchTerm, movie) => {
  try {
    const result = await database.listDocuments(databse_id, collection_id, [
      Query.equal("searchTerm", searchTerm),
    ]);

    if (result.documents.length > 0) {
      const document = result.documents[0];
      await database.updateDocument(databse_id, collection_id, document.$id, {
        count: document.count + 1,
      });
      console.log("Document updated");
    } else {
      await database.createDocument(databse_id, collection_id, ID.unique(), {
        searchTerm: searchTerm,
        count: 1,
        movie_id: movie.id,
        poster_url: movie.poster_url || movie.poster || "No-Poster.png",
      });
      console.log("Document created");
    }
  } catch (error) {
    console.error("Error updating search count:", error.message || error);
  }
};

export const getTrendingMovies =async()=>{
  try{
    const result =await database.listDocuments(databse_id, collection_id, [
      Query.orderDesc("count"),
      Query.limit(5) // Fetch top 5 trending movies
    ])
   // console.log("Trending Movies:", result.documents);
    return result.documents;
  }catch(error){
    console.error("Error fetching trending movies:", error.message || error);
  }
}