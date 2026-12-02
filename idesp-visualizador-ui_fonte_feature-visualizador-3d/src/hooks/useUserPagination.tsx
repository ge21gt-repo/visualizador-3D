import React, { createContext, useContext, useState, PropsWithChildren, useEffect } from 'react'

interface IUserPagination {
    page: number;
    handlePage: (page: number) => void;
    setTotalPages: React.Dispatch<React.SetStateAction<number>>
    totalPages: number;
    search: string;
    setSearch: React.Dispatch<React.SetStateAction<string>>
    filter: string;
    handleFilter: React.Dispatch<React.SetStateAction<string>>
    showOnlyFavorites: boolean;
    toggleShowOnlyFavorites: () => void;
    resetFilters: () => void;
}

const UserPaginationContext = createContext({} as IUserPagination)

export const UserPaginationProvider: React.FC<PropsWithChildren> = ({ children }) => {
    const [page, handlePage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [search, setSearch] = useState('')
    const [filter, handleFilter] = useState('')
    const [showOnlyFavorites, setShowOnlyFavorites] = useState(false)
   
    useEffect(() => {
        handlePage(0)
    }, [filter, search, showOnlyFavorites])

    const toggleShowOnlyFavorites = (): void => {
        setShowOnlyFavorites(prevState => !prevState);
    };

    const resetFilters = (): void => {
        setSearch('');
        handleFilter('');
        setShowOnlyFavorites(false);
    };
 
    const provider = { 
        page, 
        handlePage, 
        totalPages, 
        setTotalPages, 
        search, 
        setSearch, 
        filter, 
        handleFilter,
        showOnlyFavorites,
        toggleShowOnlyFavorites,
        resetFilters
    }

    return (
        <UserPaginationContext.Provider value={provider}>
            {children}
        </UserPaginationContext.Provider>
    )
}

export const userPagination = () => useContext(UserPaginationContext)