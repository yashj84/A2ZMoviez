
import './css/App.css';

import CatalogDiagnostics from './components/CatalogDiagnostics';
import Bollywood from './components/pages/Bollywood';
import Home from './components/pages/Home';
import Favorites from './components/pages/Favorites';
import { Routes, Route, useMatch } from 'react-router-dom';
import NavBar from './components/navbar';
import { useState } from "react";
import { MovieProvider } from './context/MovieContext';
import MovieDetails from "./components/pages/MovieDetails";
import TVDetails from './components/pages/TVDetails';
import {nativeAndroid} from './services/android';
import Random from './components/pages/random';

function App() {
    const movie = useMatch("/movie/:id");
    const cinema = nativeAndroid && movie;

    const [selectedGenre, setSelectedGenre] = useState("");
    const [resetHome, setResetHome] = useState(0);
    const [selectedType, setSelectedType] = useState("multi");

    return (

        <MovieProvider>

            {!cinema && <NavBar
                onTypeChange={setSelectedType}
                selectedType={selectedType}
                selectedGenre={selectedGenre}
                onGenreChange={setSelectedGenre}
                resetHome={() => {
                    setSelectedGenre("");
                    setResetHome(prev => prev + 1);
                }}
            />}

            <main className="main-content">

                <Routes>


                    <Route
                        path="/"
                        element={
                            <Home
                                key={`${selectedGenre}-${selectedType}-${resetHome}`}
                                selectedGenre={selectedGenre}
                                selectedType={selectedType}
                                resetHome={resetHome}
                            />
                        }
                    />

                    <Route path="/diagnostics" element={<CatalogDiagnostics />} />
                    <Route path="/bollywood" element={<Bollywood />} />

                    <Route
                        path="/favorites"
                        element={<Favorites />}
                    />

                    <Route
                        path="/movie/:id"
                        element={<MovieDetails />}
                    />

                    <Route
                        path="/tv/:id"
                        element={<TVDetails />}
                    />

                    <Route
                        path="/random"
                        element={<Random />}
                    />

                </Routes>

            </main>

        </MovieProvider>

    );
}

export default App;

