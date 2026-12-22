import React from "react";
import { Link } from "react-router";

export default function VideoCard({ video }) {
  return (
    <Link className="card" to={`/videos/${video.id}`}>
      <img src={video.poster} alt="" width="960" height="540" />
      <span>
        <strong>{video.title}</strong>
        <span>{video.channel}</span>
      </span>
    </Link>
  );
}
