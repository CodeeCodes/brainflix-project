import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { newId, takePoster } from "../helpers";

export default function Upload({ onSave }) {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    document.title = "Upload | BrainFlix";
  }, []);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const publish = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setProblem("");
    let poster;
    try {
      poster = await takePoster(file);
    } catch (error) {
      console.error(error);
      setProblem("This video can't be played here. Please choose another one.");
      setSaving(false);
      return;
    }
    const video = {
      id: newId(),
      title: form.get("title").trim(),
      description: form.get("description").trim(),
      time: Date.now(),
      poster,
      file,
    };
    try {
      await onSave(video);
    } catch (error) {
      console.error(error);
      setProblem(
        "The video couldn't be saved on this device. It may be too big, or your browser may be in private mode."
      );
      setSaving(false);
      return;
    }
    navigate(`/videos/${video.id}`);
  };

  return (
    <form className="upload" onSubmit={publish}>
      <h1>Upload a video</h1>
      <p>Your video is saved in this browser. Nobody else can see it.</p>
      <label>
        Video
        <input
          type="file"
          accept="video/*"
          required
          onChange={(event) => setFile(event.target.files[0] || null)}
        />
      </label>
      {file && preview && <video src={preview} controls playsInline muted />}
      <label>
        Title
        <input name="title" required maxLength="100" pattern=".*\S.*" />
      </label>
      <label>
        Description (optional)
        <textarea name="description" rows="4" maxLength="1000" />
      </label>
      {problem && <p role="alert">{problem}</p>}
      <button disabled={saving}>{saving ? "Publishing..." : "Publish"}</button>
    </form>
  );
}
