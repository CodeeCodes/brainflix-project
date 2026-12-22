import React from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import logo from "../assets/logo.svg";

export default function Header() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const text = params.get("q") || "";

  const search = (event) => {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q").trim();
    navigate(query ? `/?${new URLSearchParams({ q: query })}` : "/");
  };

  return (
    <header>
      <Link to="/">
        <img src={logo} alt="BrainFlix home" width="150" height="30" />
      </Link>
      <form role="search" onSubmit={search}>
        <input
          type="search"
          name="q"
          aria-label="Search videos"
          placeholder="Search videos"
          defaultValue={text}
          key={text}
        />
      </form>
      <Link className="button" to="/upload">
        Upload
      </Link>
    </header>
  );
}
