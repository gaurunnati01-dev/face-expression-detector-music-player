import React from 'react'
import { useState } from 'react'
import './MoodSongs.css'

const MoodSongs = ({ Songs }) => {

 
  const [isPlaying, setIsPlaying ] = useState(null);
  const handlePlayPause = (index) => {
    if(isPlaying === index) {
     setIsPlaying(null);
    } else {
      setIsPlaying(index);
    }
  };
  return (
    <div className='mood-songs'>
      <h2>RECOMMENDED SONGS</h2>
      {Songs.map((songs, index) => (

        <div className='song' key={index}>
          <div className="title">
            <h3>{songs.title}</h3>
            <p>{songs.artist}</p>
          </div>
          <div className="play-pause-button">
             {
              isPlaying === index &&
              <audio 
             src={songs.audio} style={{
              display:'none'
             }}
             autoPlay={isPlaying === index}
             ></audio>
            }  
            <button onClick={() => handlePlayPause(index)}>
              {isPlaying === index ?  <i className="ri-pause-circle-fill"></i> : <i className="ri-play-circle-fill"></i> }
            </button>
            </div>
            

          </div>
    ))}
        </div>
      )
}

      export default MoodSongs
