import React, { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router";
import Header from "./components/header";
import Home from "./pages/home";
import Upload from "./pages/upload";
import Watch from "./pages/watch";
import { deleteUpload, loadUploads, saveUpload } from "./storage";
import data from "./videos.json";

const VIDEOS = data.map((video) => ({
  ...video,
  poster: `${import.meta.env.BASE_URL}videos/${video.file}.webp`,
  src: `${import.meta.env.BASE_URL}videos/${video.file}.mp4`,
}));

const fromUpload = ({ file, ...video }) => ({
  ...video,
  channel: "You",
  views: null,
  likes: 0,
  comments: [],
  own: true,
  src: URL.createObjectURL(file),
});

export default function App() {
  // null until the uploads on this device have been read
  const [uploads, setUploads] = useState(null);
  const { pathname } = useLocation();

  useEffect(() => {
    let current = true;
    loadUploads()
      .then((saved) => {
        if (!current) return;
        setUploads(saved.sort((a, b) => b.time - a.time).map(fromUpload));
      })
      .catch((error) => {
        console.error("Couldn't read the uploads on this device", error);
        if (current) setUploads([]);
      });
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    // The braces matter: newer browsers return a promise from scrollTo, and React
    // would take a returned value for a clean-up function
    window.scrollTo(0, 0);
  }, [pathname]);

  const videos = [...(uploads || []), ...VIDEOS];

  const add = async (upload) => {
    await saveUpload(upload);
    setUploads((list) => [fromUpload(upload), ...(list || [])]);
  };
  const remove = async (video) => {
    await deleteUpload(video.id);
    URL.revokeObjectURL(video.src);
    setUploads((list) => list.filter(({ id }) => id !== video.id));
  };

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home videos={videos} />} />
          <Route
            path="/videos/:id"
            element={<Watch videos={videos} ready={uploads !== null} onDelete={remove} />}
          />
          <Route path="/upload" element={<Upload onSave={add} />} />
          <Route path="*" element={<Home videos={videos} />} />
        </Routes>
      </main>
      <footer>
        A student project with sample videos and sample view counts. Your
        uploads, likes and comments stay on this device. Made by{" "}
        <a href="https://github.com/CodeeCodes">Codee Palmer</a>.
      </footer>
    </>
  );
}
