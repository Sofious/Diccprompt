import { BrowserRouter } from "react-router";

import { loadFromLocalStorage } from './store/index';

import Router from "./Router"

function App() {
  loadFromLocalStorage();
  const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";
  return (
    <BrowserRouter basename={basename}>
      <Router />
    </BrowserRouter>
  )
}

export default App
