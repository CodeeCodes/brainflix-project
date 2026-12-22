import React, { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import VideoCard from "../components/video_card";
import { searchVideos } from "../helpers";

export default function Home({ videos }) {
  const [params] = useSearchParams();
  const text = params.get("q") || "";
  const found = searchVideos(videos, text);

  useEffect(() => {
    document.title = text ? `${text} | BrainFlix` : "BrainFlix";
  }, [text]);

  return (
    <>
      <h1 className={text ? "" : "hidden"}>
        {text ? `Results for "${text}"` : "Videos"}
      </h1>
      {found.length ? (
        <div className={text ? "grid" : "grid featured"}>
          {found.map((video) => (
            <VideoCard video={video} key={video.id} />
          ))}
        </div>
      ) : (
        <p>
          No videos match that search. <Link to="/">See all videos</Link>
        </p>
      )}
    </>
  );
}
