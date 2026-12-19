import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import FilterSidebar from "../components/FilterSidebar";
import ListingCard from "../components/ListingCard";
import Pagination from "../components/Pagination";

const SORTS = [
  ["", "Newest first"],
  ["price", "Price: low to high"],
  ["-price", "Price: high to low"],
  ["-year", "Year: newest"],
  ["mileage_km", "Mileage: lowest"],
];

export default function Home() {
  const [params, setParams] = useSearchParams();
  const [makes, setMakes] = useState([]);
  const [data, setData] = useState({ count: 0, results: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [text, setText] = useState(params.get("search") ?? "");

  const query = params.toString();
  const page = Number(params.get("page") ?? 1);

  // Change some URL params; any change except paging sends you back to page 1
  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) =>
      v === "" || v == null ? next.delete(k) : next.set(k, v)
    );
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };

  useEffect(() => {
    api("/makes/").then(setMakes).catch(() => {});
  }, []);

  // Keep the search box in sync with the URL (back button, clear all)
  useEffect(() => {
    setText(params.get("search") ?? "");
  }, [query]);

  useEffect(() => {
    let ignore = false; // ignore out-of-date responses if the user changes filters quickly
    setLoading(true);
    setError("");
    api(`/listings/?${query}`)
      .then((d) => { if (!ignore) setData(d); })
      .catch((e) => {
        if (ignore) return;
        if (e.status === 404 && params.has("page")) update({ page: "" }); // page out of range
        else setError("Could not load listings.");
      })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [query]);

  const goToPage = (p) => {
    update({ page: p === 1 ? "" : String(p) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="page">
      <h1>Cars for sale in Kenya</h1>
      <form
        className="searchbar"
        onSubmit={(e) => { e.preventDefault(); update({ search: text.trim() }); }}
      >
        <input
          type="search"
          placeholder="Search make, model or location"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <div className="toolbar">
        <p className="muted">
          {loading ? "Loading..." : `${data.count} car${data.count === 1 ? "" : "s"} found`}
        </p>
        <div className="toolbar-right">
          <button type="button" className="filters-toggle" onClick={() => setShowFilters((s) => !s)}>
            {showFilters ? "Hide filters" : "Filters"}
          </button>
          <select value={params.get("ordering") ?? ""} onChange={(e) => update({ ordering: e.target.value })}>
            {SORTS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
          </select>
        </div>
      </div>

      <div className="browse">
       <FilterSidebar
  params={params}
  makes={makes}
  onApply={(changes) => { update(changes); setShowFilters(false); }}
  onClose={() => setShowFilters(false)}
  className={showFilters ? "open" : ""}
/>

        <div className={loading ? "results loading" : "results"}>
          {error && <p className="error">{error}</p>}

          {!error && !loading && data.results.length === 0 && (
            <div>
              <p>No cars match your search.</p>
              <button onClick={() => setParams(new URLSearchParams())}>Clear all filters</button>
            </div>
          )}

          <div className="grid">
            {data.results.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>

          <Pagination page={page} count={data.count} onPage={goToPage} />
        </div>
      </div>
    </div>
  );
}