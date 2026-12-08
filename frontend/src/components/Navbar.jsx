import { Link, useSearchParams } from "react-router";

const Navbar = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchValue = searchParams.get("q") ?? "";

  const handleSearchChange = (event) => {
    const value = event.target.value;

    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      if (value) nextParams.set("q", value);
      else nextParams.delete("q");
      return nextParams;
    }, { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 grid h-24 grid-cols-[1fr_minmax(260px,460px)_1fr] items-center border-b border-[#aab5c5] bg-[#edf1f7] px-8 max-md:px-5 max-sm:h-auto max-sm:grid-cols-1 max-sm:gap-3 max-sm:px-4 max-sm:py-3">
      <Link
        to="/"
        aria-label="Pulseworks home"
        className="flex shrink-0 items-center gap-2.5 justify-self-start text-[23px] font-bold tracking-tight text-[#203b5e] no-underline"
      >
        <svg aria-hidden="true" viewBox="0 0 36 36" className="h-9 w-9" fill="none">
          <rect width="36" height="36" rx="11" fill="#203b5e" />
          <path d="m9.5 18.5 5.3 5.1L26.8 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Pulseworks</span>
      </Link>

      <label className="relative w-full justify-self-center">
        <span className="sr-only">Search users or tasks</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
          <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
          <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={searchValue}
          onChange={handleSearchChange}
          placeholder="Search"
          className="h-[58px] w-full rounded-md border-2 border-[#aab5c5] bg-white pl-10 pr-4 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#315477] focus:ring-4 focus:ring-blue-100"
        />
      </label>

      <span aria-hidden="true" className="max-sm:hidden" />
    </header>
  );
};

export default Navbar;
