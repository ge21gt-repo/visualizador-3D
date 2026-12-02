// import { useRef } from "react";
import "./style.css";
// import { BiSearch } from 'react-icons/all'
import debounce from "lodash.debounce";
import { userPagination } from "../../hooks/useUserPagination";
import { BiSearch } from "react-icons/bi";

export function SearchBar({ placeholder, setSearch }: { placeholder: string; setSearch: any}) {
  const { filter,  } = userPagination()

  // const debouncedSave = useRef(debounce(nextValue => setSearch(nextValue), 1000))
  //   .current;

  const minChar = 3;

  const handleFilter = (event: { target: { value: string; }; }) => (event.target.value.length >= minChar 
    
  || !event.target.value.length) && setSearch(event.target.value)

  return (
    <div className="search">
      <div className="searchInputs">
        <input
          type="text"
          placeholder={placeholder}
          defaultValue={filter}
          onChange={debounce(handleFilter, 500)}
        />
        <div className="searchIcon">
          <BiSearch />
        </div>
      </div>
    </div>
  );
}