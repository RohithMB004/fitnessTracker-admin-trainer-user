import React, { useState, useEffect } from "react";
import { Navbar, Nav, Dropdown, Badge } from 'react-bootstrap';
// cant use <a> in react, instead, use <link> from react router dom
import { Link, useLocation } from "react-router-dom";
import Auth from "../utils/auth"
import { getNotifications, markNotificationRead } from "../utils/API";
import heart from "../assets/images/heart.png"

export default function Header() {

  const loggedIn = Auth.loggedIn();
  const isAdmin = loggedIn ? Auth.getRole() === 'admin' : false;
  const isTrainer = loggedIn ? Auth.getRole() === 'trainer' : false;
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const isLoginPage = location.pathname === '/login';
  const isSignupPage = location.pathname === '/signup';

  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (loggedIn) {
      loadNotifications();
    }
  }, [loggedIn]);

  const loadNotifications = async () => {
    try {
      const token = Auth.getToken();
      const res = await getNotifications(token);
      if (res.ok) setNotifications(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const handleReadNotification = async (id) => {
    try {
      const token = Auth.getToken();
      const res = await markNotificationRead(id, token);
      if (res.ok) loadNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  return (

    <Navbar collapseOnSelect expand="sm" variant="dark" bg={loggedIn && !isHomePage ? "dark" : null}>
      {loggedIn ? (
        <>
          <Navbar.Brand as={Link} to="/" className="brand brand-logged d-flex align-items-center">
            <img alt="heart" style={{ display: "inline" }} src={heart} className="heart-icon" />
            FitTrack
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="responsive-navbar-nav" />
          <Navbar.Collapse id="responsive-navbar-nav" className="justify-content-end">
            <Nav >
              {isAdmin ? (
                <>
                  <Nav.Link as={Link} to="/admin" eventKey="0">Admin</Nav.Link>
                  <Nav.Link onClick={Auth.logout} >Logout </Nav.Link>
                </>
              ) : isTrainer ? (
                <>
                  <Nav.Link as={Link} to="/trainer" eventKey="0">Trainer</Nav.Link>
                  <Nav.Link as={Link} to="/messages" eventKey="0">Messages</Nav.Link>

                  <Dropdown align="end">
                    <Dropdown.Toggle variant="link" id="dropdown-notifications" className="nav-link text-decoration-none">
                      Alerts {unreadCount > 0 && <Badge bg="danger">{unreadCount}</Badge>}
                    </Dropdown.Toggle>
                    <Dropdown.Menu style={{ minWidth: '300px', maxHeight: '400px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <Dropdown.Item disabled>No notifications</Dropdown.Item>
                      ) : (
                        notifications.map(notif => (
                          <Dropdown.Item 
                            key={notif._id} 
                            onClick={() => handleReadNotification(notif._id)}
                            style={{ whiteSpace: 'normal', backgroundColor: notif.read ? 'transparent' : '#f8f9fa' }}
                          >
                            <small className="text-muted d-block">{new Date(notif.timestamp).toLocaleString()}</small>
                            {notif.message}
                          </Dropdown.Item>
                        ))
                      )}
                    </Dropdown.Menu>
                  </Dropdown>

                  <Nav.Link onClick={Auth.logout} >Logout </Nav.Link>
                </>
              ) : (
                <>
                  <Nav.Link as={Link} to="/find-trainers" eventKey="0">Find Trainers</Nav.Link>
                  <Nav.Link as={Link} to="/my-programs" eventKey="0">My Programs</Nav.Link>
                  <Nav.Link as={Link} to="/messages" eventKey="0">Messages</Nav.Link>
                  <Nav.Link as={Link} to="/nutrition" eventKey="0">Nutrition</Nav.Link>
                  <Nav.Link as={Link} to="/exercise" eventKey="1" >Exercise</Nav.Link>
                  <Nav.Link as={Link} to="/history" eventKey="2">History</Nav.Link>

                  <Dropdown align="end">
                    <Dropdown.Toggle variant="link" id="dropdown-notifications" className="nav-link text-decoration-none">
                      Alerts {unreadCount > 0 && <Badge bg="danger">{unreadCount}</Badge>}
                    </Dropdown.Toggle>
                    <Dropdown.Menu style={{ minWidth: '300px', maxHeight: '400px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <Dropdown.Item disabled>No notifications</Dropdown.Item>
                      ) : (
                        notifications.map(notif => (
                          <Dropdown.Item 
                            key={notif._id} 
                            onClick={() => handleReadNotification(notif._id)}
                            style={{ whiteSpace: 'normal', backgroundColor: notif.read ? 'transparent' : '#f8f9fa' }}
                          >
                            <small className="text-muted d-block">{new Date(notif.timestamp).toLocaleString()}</small>
                            {notif.message}
                          </Dropdown.Item>
                        ))
                      )}
                    </Dropdown.Menu>
                  </Dropdown>

                  <Nav.Link onClick={Auth.logout} >Logout </Nav.Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </>) :
        (<Navbar.Brand as={Link} to="/" className={`brand brand-new mx-auto d-flex align-items-center
          ${isLoginPage || isSignupPage ? "brand-text" : null}`}>
          <img alt="heart" style={{ display: "inline" }} src={heart} className="heart-icon" />
          FitTrack
        </Navbar.Brand>)}
    </Navbar >
  );
}
