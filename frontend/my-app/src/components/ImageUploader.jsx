import { useEffect, useState } from "react";

const MAX_FILES = 10;
const MAX_SIZE = 5 * 1024 * 1024; // matches the backend limit

export default function ImageUploader({ files, setFiles }) {
  const [previews, setPreviews] = useState([]);
  const [message, setMessage] = useState("");

  // Build preview URLs, and free them when the files change or the component unmounts
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const onPick = (e) => {
    const picked = Array.from(e.target.files);
    const ok = picked.filter((f) => f.size <= MAX_SIZE);
    setMessage(ok.length < picked.length ? "Some images were skipped (max 5 MB each)." : "");
    setFiles([...files, ...ok].slice(0, MAX_FILES));
    e.target.value = ""; // lets the user pick the same file again
  };

  const remove = (i) => setFiles(files.filter((_, idx) => idx !== i));

  return (
    <div>
      <label>Photos ({files.length}/{MAX_FILES}). The first one is the cover photo.</label>
      <input type="file" accept="image/*" multiple onChange={onPick} />
      {message && <p className="error">{message}</p>}
      <div className="thumbs">
        {previews.map((src, i) => (
          <div key={src} className="thumb">
            <img src={src} alt="" />
            <button type="button" onClick={() => remove(i)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}