import React from "react";
import { MemoryRouter } from "react-router";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
import { deleteUpload, loadUploads, saveUpload } from "./storage";

vi.mock("./storage", async (original) => ({
  ...(await original()),
  loadUploads: vi.fn(),
  saveUpload: vi.fn(),
  deleteUpload: vi.fn(),
}));
vi.mock("./helpers", async (original) => ({
  ...(await original()),
  takePoster: vi.fn().mockResolvedValue("data:image/jpeg;base64,x"),
}));

const show = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(window, "confirm").mockReturnValue(true);
  window.scrollTo = vi.fn().mockResolvedValue();
  URL.createObjectURL = vi.fn(() => "blob:test");
  URL.revokeObjectURL = vi.fn();
  loadUploads.mockResolvedValue([]);
  saveUpload.mockResolvedValue();
  deleteUpload.mockResolvedValue();
});
afterEach(cleanup);

test("search finds videos and explains when there are none", () => {
  show("/");
  const box = screen.getByLabelText("Search videos");
  fireEvent.change(box, { target: { value: "bmx" } });
  fireEvent.submit(box.form);
  expect(screen.getByText("BMX Rampage: 2018 Highlights")).toBeTruthy();
  expect(screen.queryByText("Cruising Destination Ideas")).toBeNull();
  const again = screen.getByLabelText("Search videos");
  fireEvent.change(again, { target: { value: "zzz" } });
  fireEvent.submit(again.form);
  expect(screen.getByText(/No videos match/)).toBeTruthy();
});

test("likes and comments stay with their own video after a reload", () => {
  show("/videos/1af0jruup5gu");
  fireEvent.click(screen.getByText(/^Like 110,985/));
  const box = screen.getByLabelText("Add a comment");
  fireEvent.change(box, { target: { value: "What a ride" } });
  fireEvent.submit(box.form);
  cleanup();
  show("/videos/1af0jruup5gu");
  expect(screen.getByText(/^Liked 110,986/)).toBeTruthy();
  expect(screen.getByText("4 comments")).toBeTruthy();
  cleanup();
  show("/videos/1a4kjruuedd9");
  expect(screen.queryByText("What a ride")).toBeNull();
  expect(screen.getByText("0 comments")).toBeTruthy();
});

const upload = () => {
  show("/upload");
  fireEvent.change(screen.getByLabelText("Video"), {
    target: { files: [new File(["x"], "a.mp4", { type: "video/mp4" })] },
  });
  fireEvent.change(screen.getByLabelText("Title"), { target: { value: "My trip" } });
  fireEvent.submit(screen.getByLabelText("Title").form);
};

test("an upload opens after publishing and can be deleted", async () => {
  upload();
  await screen.findByRole("heading", { name: "My trip" });
  fireEvent.click(screen.getByText("Delete video"));
  await screen.findByRole("heading", { name: "Videos" });
  expect(screen.queryByText("My trip")).toBeNull();
});

test("a failed save keeps the form and says why", async () => {
  saveUpload.mockRejectedValueOnce(new Error("full"));
  upload();
  await screen.findByText(/couldn't be saved/);
  expect(screen.getByLabelText("Title").value).toBe("My trip");
});

test("an unknown video is explained", async () => {
  show("/videos/nope");
  await screen.findByText("Video not found");
});
