import { BrowserRouter, Routes, Route } from "react-router-dom";
import Desktop from "./pages/Desktop";
import NotFound from "./pages/NotFound";

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Desktop />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);

export default App;
