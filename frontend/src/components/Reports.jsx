import { NavLink } from "react-router-dom";
import logo2 from "../assets/images/logoo.png";
import bigo from "../assets/images/bigo.png";
const Reports = () => {
    return ( 
        <div>
            <div id="grid">
            <div className="navbar">
                <img className="lnu" src={logo2} width={50} />
            </div>
            <div className="sidebar">
                <img src={bigo} width={200}/>
                <hr />
                <ul className="flex">
                    <li><NavLink to="/">Job order</NavLink></li>
                    <li><NavLink to="/reports">Reports</NavLink></li>
                </ul>
            </div>
            <div className="wrapper">
                <div className="text-center">
                    <h1 className="lead">Reports not available yet.</h1>
                </div>
            </div>
            </div>
        </div>
     );
}   
 
export default Reports;