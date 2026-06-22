import NavBar from "./components/NavBar";
import JobOrder from "./components/JobOrder";
import { Toaster } from "react-hot-toast";
import { Outlet } from "react-router-dom";
const App = () => {
  return ( 
    <>
      <Outlet />
      <Toaster position="top-center" />
    </>
   );
}
 
export default App;
