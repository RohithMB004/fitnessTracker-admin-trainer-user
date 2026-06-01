import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Table } from 'react-bootstrap';
import { getNutritionLogs, logNutrition, getRecommendations } from '../utils/API';
import Auth from '../utils/auth';
import Header from '../components/Header';

export default function Nutrition() {
  const [logs, setLogs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [newLog, setNewLog] = useState({ foodItem: '', calories: '', protein: '', carbs: '', fat: '' });

  const loadData = async () => {
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;

      const logsRes = await getNutritionLogs(token);
      if (logsRes.ok) setLogs(await logsRes.json());

      const recRes = await getRecommendations(token);
      if (recRes.ok) setRecommendations(await recRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewLog({ ...newLog, [name]: value });
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;

      const response = await logNutrition(newLog, token);
      if (response.ok) {
        setNewLog({ foodItem: '', calories: '', protein: '', carbs: '', fat: '' });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="premium-page">
      <Header />
      <Container className="mt-4">
        <h2 className="title premium-title text-center">Nutrition & Insights</h2>
        <p className="text-muted text-center mb-5">Track meals, monitor macros, and receive custom dietary feedback</p>
        
        <Row className="mt-4">
          <Col lg={4} className="mb-4">
            {/* Health Recommendations Card */}
            <Card className="glass-card mb-4 border-0">
              <Card.Header className="glass-card-header py-3">
                🎯 Health Insights
              </Card.Header>
              <Card.Body className="p-4">
                {recommendations.length === 0 ? (
                  <p className="text-muted mb-0 small">No custom insights generated. Ensure your goals and physical details are set in your profile.</p>
                ) : (
                  <ul className="rec-list mb-0">
                    {recommendations.map((rec, index) => (
                      <li key={index} className="rec-list-item text-light small">{rec}</li>
                    ))}
                  </ul>
                )}
              </Card.Body>
            </Card>

            {/* Log a Meal Card */}
            <Card className="glass-card border-0">
              <Card.Header className="glass-card-header py-3">
                🥗 Log a Meal
              </Card.Header>
              <Card.Body className="p-4">
                <Form onSubmit={handleLogSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="glass-label">Food Item</Form.Label>
                    <Form.Control 
                      type="text" 
                      name="foodItem" 
                      placeholder="e.g. Grilled Chicken Breast"
                      value={newLog.foodItem} 
                      onChange={handleChange} 
                      required 
                      className="glass-input"
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="glass-label">Calories</Form.Label>
                    <Form.Control 
                      type="number" 
                      name="calories" 
                      placeholder="0 kcal"
                      value={newLog.calories} 
                      onChange={handleChange} 
                      required 
                      className="glass-input"
                    />
                  </Form.Group>
                  <Row>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label className="glass-label">Protein (g)</Form.Label>
                        <Form.Control 
                          type="number" 
                          name="protein" 
                          placeholder="0g"
                          value={newLog.protein} 
                          onChange={handleChange} 
                          className="glass-input"
                        />
                      </Form.Group>
                    </Col>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label className="glass-label">Carbs (g)</Form.Label>
                        <Form.Control 
                          type="number" 
                          name="carbs" 
                          placeholder="0g"
                          value={newLog.carbs} 
                          onChange={handleChange} 
                          className="glass-input"
                        />
                      </Form.Group>
                    </Col>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Label className="glass-label">Fat (g)</Form.Label>
                        <Form.Control 
                          type="number" 
                          name="fat" 
                          placeholder="0g"
                          value={newLog.fat} 
                          onChange={handleChange} 
                          className="glass-input"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Button className="glass-btn-primary w-100 mt-3" type="submit">Log Meal</Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          {/* Recent Nutrition Logs Card */}
          <Col lg={8} className="mb-4">
            <Card className="glass-card border-0">
              <Card.Header className="glass-card-header py-3">
                📊 Recent Nutrition History
              </Card.Header>
              <Card.Body className="p-4">
                {logs.length === 0 ? (
                  <p className="text-muted text-center py-5">No meals logged yet. Start logging your food intake to see insights.</p>
                ) : (
                  <Table responsive hover className="glass-table m-0">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Food Item</th>
                        <th>Calories</th>
                        <th>Protein (g)</th>
                        <th>Carbs (g)</th>
                        <th>Fat (g)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log) => (
                        <tr key={log._id}>
                          <td className="small text-info">{new Date(log.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</td>
                          <td className="fw-semibold text-white">{log.foodItem}</td>
                          <td className="rate-badge text-warning font-monospace fs-5">{log.calories} <small className="text-muted font-sans fs-6">kcal</small></td>
                          <td className="font-monospace">{log.protein !== undefined && log.protein !== null ? `${log.protein}g` : '-'}</td>
                          <td className="font-monospace">{log.carbs !== undefined && log.carbs !== null ? `${log.carbs}g` : '-'}</td>
                          <td className="font-monospace">{log.fat !== undefined && log.fat !== null ? `${log.fat}g` : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
