import React from "react";
import "./MovieCard.css";
const MovieCard = ({
  movie: {
    id,
    title,
    poster_url,
    poster,
    source_release_date,
    tmdb_type,
    release_date,
    source_name,
    is_original,
    user_rating,
    type,
  },
}) => {
  const randomRating = (Math.random() * 3.5 + 6).toFixed(1); // range: 6.0 - 9.5

  return (
    <div className="movie-card">
      <img src={poster_url||poster || "No-Poster.png"} alt="title" />
      <div className="mt-4 text-white">
        <h3>{title}</h3>
        <div className="content">
          <div className="rating">
            <img className="star" src="star.svg" alt="star icon" />
            <span className="text-yellow-500">{user_rating||randomRating}</span>
          </div>
          <div className="date">
           
            <span>{source_release_date||release_date}</span>
          </div>
          <div>
            <p>Watch At : {source_name}</p>
            <p>Category : {type=type.includes('_') ? type.split('_').join(' ') : type}</p>
          
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
