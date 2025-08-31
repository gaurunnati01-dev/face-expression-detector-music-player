
import  FaceExpressionDetector from "./componenets/FaceExpressionDetector"
import './App.css'

import MoodSongs from "./componenets/MoodSongs"
import { useState } from "react"

function App() {

  const[Songs, setSongs]= useState([
     {
      title:"test_title",
      artist:"test_artist",
      url:"test_url",
     },
      {
      title:"test_title",
      artist:"test_artist",
      url:"test_url",
     },
      {
      title:"test_title",
      artist:"test_artist",
      url:"test_url",
     },
      {
      title:"test_title",
      artist:"test_artist",
      url:"test_url",
     },
      {
      title:"test_title",
      artist:"test_artist",
      url:"test_url",
     },
  ])
  return (
    <>
      < FaceExpressionDetector setSongs={setSongs}/>
      <MoodSongs Songs={Songs}/>
    </>
  )
}

export default App
