import "@fontsource/cormorant-garamond/latin-300.css";import "@fontsource/cormorant-garamond/latin-400.css";import "@fontsource/cormorant-garamond/latin-500.css";import "@fontsource/cormorant-garamond/latin-300-italic.css";import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/cinzel/latin-400.css";import "@fontsource/cinzel/latin-500.css";import "@fontsource/instrument-sans/latin-400.css";import "@fontsource/instrument-sans/latin-500.css";import "@fontsource/instrument-sans/latin-600.css";
import {createRoot} from "react-dom/client";import {BrowserRouter} from "react-router-dom";
import {StoreProvider} from "./store";import {watchImages} from "./components/Extras";watchImages();
import {startMotion} from "./motion";startMotion();import Layout from "./components/Layout";import "./styles.css";
createRoot(document.getElementById("root")).render(<BrowserRouter><StoreProvider><Layout/></StoreProvider></BrowserRouter>);
