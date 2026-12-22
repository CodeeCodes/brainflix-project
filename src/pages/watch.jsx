import React, { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Comments from "../components/comments";
import VideoCard from "../components/video_card";
import { showDate } from "../helpers";
import { useStored } from "../storage";

export default function Watch({ videos, ready, onDelete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [liked, setLiked] = useStored("brainflix-likes", []);
  const video = videos.find((other) => other.id === id);
  const title = video?.title;

  useEffect(() => {
    document.title = title ? `${title} | BrainFlix` : "BrainFlix";
  }, [title]);

  if (!video) {
    return ready ? (
      <>
        <h1>Video not found</h1>
        <p>
          Uploads can only be watched on the device they were added on.{" "}
          <Link to="/">See all videos</Link>
        </p>
      </>
    ) : (
      <p>Loading...</p>
    );
  }

  const likes = liked.includes(id);
  const remove = async () => {
    if (!window.confirm(`Delete ${video.title}?`)) return;
    try {
      await onDelete(video);
      navigate("/");
    } catch (error) {
      console.error(error);
      window.alert("The video couldn't be deleted. Please try again.");
    }
  };

  return (
    <div className="watch">
      <div>
        <video src={video.src} poster={video.poster} controls playsInline key={id} />
        <h1>{video.title}</h1>
        <div className="facts">
          <p>
            <strong>{video.channel}</strong>
            <br />
            {video.views !== null && `${video.views.toLocaleString("en-US")} views, `}
            {showDate(video.time)}
          </p>
          <button
            aria-pressed={likes}
            onClick={() =>
              setLiked(likes ? liked.filter((other) => other !== id) : [...liked, id])
            }
          >
            {likes ? "Liked" : "Like"}{" "}
            {(video.likes + (likes ? 1 : 0)).toLocaleString("en-US")}
          </button>
          {video.own && (
            <button className="quiet" onClick={remove}>
              Delete video
            </button>
          )}
        </div>
        {video.description && <p className="description">{video.description}</p>}
        <Comments video={video} key={`comments-${id}`} />
      </div>
      <aside>
        <h2>Next videos</h2>
        {videos
          .filter((other) => other.id !== id)
          .map((other) => (
            <VideoCard video={other} key={other.id} />
          ))}
      </aside>
    </div>
  );
}
