import logo from './logo.svg';
import {BrowserRouter , Routes , Route} from 'react-router-dom';
import './App.css';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';
import ClientDashboard from './Components/ClientDashboard';
import Home from './Components/Home';
import Signin from './Components/Signin';
import Signup from './Components/Signup';
import AdminDashboard from './Components/AdminDashboard';
import DriverDashboard from './Components/DriverDashboard';
import UsersManagement from "./Components/UsersManagement";
import TransportManagement from "./Components/TransportManagement";
import CreateTransportRequestPage from "./Components/CreateTransportRequestPage";
import SchedulePage from './Components/SchedulePage';
import RequestsPage from './Components/RequestsPage';
import TripsPage from './Components/TripsPage';
import ClientTripsPage from './Components/ClientTripsPage';
import AdminAnalytics from './Components/AdminAnalytics';
import DriverTripsPage from './Components/DriverTripsPage';
import DriverTransportPage from './Components/DriverTransportPage';

function App() {
  return (
      <div className="App">
        <BrowserRouter>
          <Routes>
              <Route path='/adminDashboard' Component={AdminDashboard}></Route>
              <Route path='/signin' Component={Signin}></Route>
              <Route path='/signup' Component={Signup}></Route>
              <Route path='/clientDashboard' Component={ClientDashboard}></Route>
              <Route path='/driverDashboard' Component={DriverDashboard}></Route>
              <Route path='/usersManagement' Component={UsersManagement}></Route>
              <Route path='/transportManagement' Component={TransportManagement}></Route>
              <Route path='/createTransportRequestPage' Component={CreateTransportRequestPage}></Route>
              <Route path="/schedulePage" Component={SchedulePage} />
              <Route path='/requestsPage' Component={RequestsPage}></Route>
              <Route path='/tripsPage' Component={TripsPage}></Route>
              <Route path='/clientTripsPage' Component={ClientTripsPage}></Route>
              <Route path='/adminAnalytics' Component={AdminAnalytics}></Route>
              <Route path='/driver/trips' Component={DriverTripsPage }></Route>
              <Route path='/driver/transport' Component={DriverTransportPage }></Route>
              <Route path='/' Component={Home}></Route>
          </Routes>
        </BrowserRouter>
        <ToastContainer/>
      </div>
  );
}
export default App;