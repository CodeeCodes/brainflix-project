import React from "react";
import avatar from "../assets/avatar.webp";
import { newId, showDate } from "../helpers";
import { useStored } from "../storage";

export default function Comments({ video }) {
  const [saved, setSaved] = useStored("brainflix-comments", {});
  const own = saved[video.id] || [];
  const change = (list) => setSaved({ ...saved, [video.id]: list });
  const count = own.length + video.comments.length;

  const add = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const text = new FormData(form).get("text").trim();
    if (!text) return;
    change([{ id: newId(), name: "You", text, time: Date.now() }, ...own]);
    form.reset();
  };

  return (
    <section className="comments">
      <h2>{count === 1 ? "1 comment" : `${count} comments`}</h2>
      <form onSubmit={add}>
        <img src={avatar} alt="" width="48" height="48" />
        <textarea
          name="text"
          aria-label="Add a comment"
          placeholder="Add a comment"
          rows="2"
          maxLength="500"
          required
        />
        <button>Comment</button>
      </form>
      <ul>
        {[...own, ...video.comments].map((comment) => (
          <li key={comment.id}>
            <p>
              <strong>{comment.name}</strong> <time>{showDate(comment.time)}</time>
            </p>
            <p>{comment.text}</p>
            {own.includes(comment) && (
              <button
                className="link"
                onClick={() => change(own.filter((other) => other !== comment))}
              >
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
