import Nav_bar from "../Navbar/Navbar"
import './CSS/home.css'
import About from "./About"
import Features from "./Features"
import Contact from "./Contact"
import FAQ from "./FAQ"
import UpcomingFeatures from "./Upcoming"
import WelcomeImage from "./Images/voting7.jpg"

const Home = () => {
    return (
        <div className="Home" >
            <div className="Home-content">
                <Nav_bar />
                <div className="hero-section">
                    <img src={WelcomeImage} alt="Voting System" className="hero-image" />
                    <div className="hero-overlay">
                        <h1>Online Voting System</h1>
                        <p>Secure, Transparent, and Accessible Democracy</p>
                    </div>
                </div>
                <About/>
                <Features/>
                <FAQ/>
                <UpcomingFeatures/>
                <Contact/>
            </div>
        </div>
    )
}
export default Home