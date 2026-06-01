import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Card, Row, Col } from 'react-bootstrap';
import { getMyPrograms } from '../utils/API';
import Auth from '../utils/auth';
import Header from '../components/Header';

export default function MyPrograms() {
  const [programs, setPrograms] = useState([]);

  useEffect(() => {
    loadPrograms();
  }, []);

  const loggedIn = Auth.loggedIn();

  if (!loggedIn) {
    return <Navigate to="/login" />;
  }

  const role = Auth.getRole();
  if (role === 'admin') {
    return <Navigate to="/admin" />;
  } else if (role === 'trainer') {
    return <Navigate to="/trainer" />;
  }

  const loadPrograms = async () => {
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;

      const response = await getMyPrograms(token);
      if (response.ok) {
        setPrograms(await response.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="premium-page">
      <Header />
      <Container className="mt-4">
        <h2 className="title premium-title text-center">My Workout Programs</h2>
        <p className="text-muted text-center mb-5">Your customized, trainer-assigned workout schedules and guides</p>
        
        <Row className="mt-4 justify-content-center">
          {programs.length === 0 ? (
            <Col md={8} className="text-center mt-5">
              <div className="glass-card p-5">
                <h3 className="text-white mb-3">No Assigned Programs Yet</h3>
                <p className="text-muted mb-0">When a trainer assigns you a tailored workout program, it will appear here.</p>
              </div>
            </Col>
          ) : (
            programs.map((prog) => (
              <Col md={10} key={prog._id} className="mb-4">
                <Card className="glass-card border-0">
                  <Card.Header className="glass-card-header d-flex justify-content-between align-items-center py-3">
                    <span className="fs-4 text-white fw-bold">{prog.title}</span>
                    <small className="text-info font-monospace">
                      Assigned on {new Date(prog.dateAssigned).toLocaleDateString()}
                    </small>
                  </Card.Header>
                  <Card.Body className="p-4">
                    <div className="mb-3">
                      <h6 className="text-muted text-uppercase small tracking-wider mb-2">Trainer</h6>
                      <p className="fs-5 text-white font-weight-bold">
                        🏋️‍♂️ {prog.trainer?.username} <small className="text-muted">({prog.trainer?.email})</small>
                      </p>
                    </div>
                    
                    <hr className="rgba(255,255,255,0.08) my-3" />
                    
                    <div className="mb-3">
                      <h6 className="text-muted text-uppercase small tracking-wider mb-2">Description</h6>
                      <p className="text-light">{prog.description}</p>
                    </div>

                    <hr className="rgba(255,255,255,0.08) my-3" />

                    <div>
                      <h6 className="text-muted text-uppercase small tracking-wider mb-2">Instructions</h6>
                      <div 
                        className="p-3 rounded" 
                        style={{ 
                          background: 'rgba(255,255,255,0.03)', 
                          border: '1px solid rgba(255,255,255,0.05)',
                          color: '#e2e8f0'
                        }}
                      >
                        <span style={{ whiteSpace: 'pre-wrap' }}>{prog.instructions}</span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))
          )}
        </Row>
      </Container>
    </div>
  );
}
