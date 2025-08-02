import React, { useEffect, useState } from "react";
import Loader from "./components/Loader.jsx";
import "./App.css";
import Search from "./components/Search.jsx";
import MovieCard from "./components/MovieCard.jsx";
import { getTrendingMovies, updateSearchCount } from "./appwrite.js";

const API_BASE_URL = "https://api.watchmode.com/v1/";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY; // Ensure this API key is for WatchMode, not TMDB

// ... (previous imports and API constants)

const App = () => {
  // console.log("API Key:", API_KEY);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState(""); // Initialize with empty string
  const [movies, setMovies] = useState([]); // This will now hold both releases AND detailed search results
  const [loading, setLoading] = useState(false);
  const [searchResultsIds, setSearchResultsIds] = useState([]); // Renamed for clarity: stores only IDs from initial search API call
  const [trendingMovies, setTrendingMovies] = useState([]); // State to hold trending movies

  const fetchMovies = async (currentSearchTerm = "") => {
    setError(""); // Clear previous errors
    // Clear movies and searchResultsIds when a new fetch starts
    setMovies([]);
    setSearchResultsIds([]); // Clear the IDs as well

    try {
      const url =
        currentSearchTerm && currentSearchTerm.trim() !== ""
          ? `${API_BASE_URL}search/?apiKey=${API_KEY}&search_field=name&search_value=${encodeURIComponent(
              currentSearchTerm
            )}`
          : `${API_BASE_URL}releases/?apiKey=${API_KEY}`;

      //console.log("Fetching Initial/Search URL:", url);

      setLoading(true);
      const response = await fetch(url);
      const json = await response.json();
      console.log("Initial/Search API Response:", json);

      if (response.ok) {
        if (currentSearchTerm && currentSearchTerm.trim() !== "") {
          // This is a search operation
          if (json.title_results && Array.isArray(json.title_results)) {
            if (json.title_results.length === 0) {
              setError("No movies found for your search.");
            } else {
              // Set the IDs. The useEffect below will fetch details and update 'movies'.
              setSearchResultsIds(json.title_results.map((item) => item.id));
            }
          } else {
            setError("No search results found or unexpected response format.");
          }
        } else {
          // This is fetching releases (initial load or search term cleared)
          if (json.releases && Array.isArray(json.releases)) {
            setMovies(json.releases);
            // Directly set initial releases to 'movies' state
            if (currentSearchTerm && json.releases.length > 0) {
              await updateSearchCount(currentSearchTerm, json.releases[0]); // Update search count for the first release found
            } // Call the function to update search count
          } else {
            setError("No recent releases found or unexpected response format.");
          }
        }
      } else {
        const errorData = json.error || "Unknown error";
        setError(
          `Failed to fetch movies: ${errorData}. Please try again later.`
        );
      }
    } catch (error) {
      // console.error("Error fetching movies:", error);
      setError("An unexpected error occurred. Please try again later.");
    } finally {
      setLoading(false); // We'll manage loading more granularly now
    }
  };

const loadTrendingMovies = async () => {
  try {
    const movies =await getTrendingMovies();
    setTrendingMovies(movies);
    //console.log("Trending Movies in app:", movies);

  } catch (error) {
    console.error("Error fetching trending movies:", error.message || error);
    
  }
}
useEffect(() => {
  loadTrendingMovies();
}, []);


  // Effect for debouncing search term input
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchMovies(searchTerm);
    }, 1000);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);



  // NEW EFFECT: To fetch detailed movie information once searchResultsIds are available
  useEffect(() => {
    const fetchMovieDetails = async () => {
      // If there are no search results IDs, or if searchTerm is empty (meaning we're displaying releases),
      // we don't need to fetch details.
      if (searchTerm.trim() === "" || searchResultsIds.length === 0) {
        setMovies([]); // Clear movies if searchResultsIds are empty but searchTerm is also empty
        setLoading(false); // Ensure loading is false if no action is taken
        return;
      }

      setLoading(true); // Set loading true while fetching details
      setError(""); // Clear any previous errors

      try {
        const detailPromises = searchResultsIds.map(async (titleId) => {
          const detailUrl = `${API_BASE_URL}title/${titleId}/details/?apiKey=${API_KEY}`;
          // console.log("Fetching Title Details URL:", detailUrl);
          const response = await fetch(detailUrl);

          if (!response.ok) {
            // console.error(`Failed to fetch details for ID ${titleId}: ${response.statusText}`);
            return null; // Return null for failed fetches
          }
          const data = await response.json();
          console.log(`Detail for ${titleId}:`, data); // Log individual detail response
          return data;
        });

        const detailedMovies = await Promise.all(detailPromises);
        // Filter out any nulls from failed fetches
        const validDetailedMovies = detailedMovies.filter(
          (movie) => movie !== null
        );

        if (validDetailedMovies.length > 0) {
          setMovies(validDetailedMovies);
          console.log("Calling updateSearchCount from detail fetch");
          await updateSearchCount(searchTerm, validDetailedMovies[0]); // ✅ Add this line
        } else {
          setError("No detailed information found for your search results.");
          setMovies([]);
        }
      } catch (error) {
        // console.error("Error fetching movie details:", error);
        setError("An error occurred while fetching movie details.");
        setMovies([]); // Clear movies on error
      } finally {
        setLoading(false); // Set loading false after all details are fetched
      }
    };

    fetchMovieDetails();
    //console.log("Search Results IDs:", searchResultsIds); // Log the IDs being processed
    //console.log("Search Term:", searchTerm); // Log the current search term
    // console.log("Movies State Before Fetching Details:", movies); // Log current movies state before fetching details
  }, [searchResultsIds, searchTerm]); // Dependency array: also depend on searchTerm to clear if it becomes empty

  return (
    <main>
      <div className="pattern" />
      <div className="wrapper">
        <header>
          <img src="./hero-img.png" alt="" />
          <h1>
            Find <span className="text-gradient">Movies</span> you'll Enjoy
            Without the Hassle
          </h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>

        {Array.isArray(trendingMovies) && trendingMovies.length > 0 && (

          <section className="trending">  
            <h2>Trending Movies</h2>
            <ul>
            
              {trendingMovies.map((movie,index) => (
                <li key={movie.$id}>
                  <p>{index+1}</p>
                  <img src={movie.poster_url} alt="" />

                </li>
           
              ))}
            </ul>
          </section>
        )}

        <section className="all-movies">
          <h2>Movies</h2>
          {loading ? (
            <Loader />
          ) : error ? (
            <p className="error text-red-500">{error}</p>
          ) : (
            <ul>
              {movies.length > 0 ? ( // Now 'movies' always contains what should be displayed
                movies.map((movie) => (
                  <div key={movie.id}>
                    <MovieCard  movie={movie} />
                  </div>
                ))
              ) : (
                <p>No movies to display.</p> // Message when no movies are found after loading
              )}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default App;
