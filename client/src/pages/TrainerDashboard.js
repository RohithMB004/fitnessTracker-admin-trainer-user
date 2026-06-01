import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, ListGroup, Card, Badge, Nav, Table, Modal } from 'react-bootstrap';
import { getTrainerClients, getTrainerPrograms, createTrainerProgram, getTrainerAppointments, updateAppointmentStatus, getTrainerEarnings, getTrainerWithdrawals, requestWithdrawal, uploadDocument, getDocuments, deleteDocument } from '../utils/API';
import Auth from '../utils/auth';
import Header from '../components/Header';

export default function TrainerDashboard() {
  const [activeTab, setActiveTab] = useState('programs');
  const [clients, setClients] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [newProgram, setNewProgram] = useState({ clientId: '', title: '', description: '', instructions: '' });
  const [earnings, setEarnings] = useState({ earnings: [], totalEarned: 0, pendingAmount: 0 });
  const [withdrawals, setWithdrawals] = useState([]);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [documents, setDocuments] = useState([]);
  const [showWithdraw, setShowWithdraw] = useState(false);

  const loadData = async () => {
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;

      const clientsRes = await getTrainerClients(token);
      if (clientsRes.ok) setClients(await clientsRes.json());

      const programsRes = await getTrainerPrograms(token);
      if (programsRes.ok) setPrograms(await programsRes.json());

      const apptRes = await getTrainerAppointments(token);
      if (apptRes.ok) setAppointments(await apptRes.json());

      const earningsRes = await getTrainerEarnings(token);
      if (earningsRes.ok) setEarnings(await earningsRes.json());

      const withdrawalsRes = await getTrainerWithdrawals(token);
      if (withdrawalsRes.ok) setWithdrawals(await withdrawalsRes.json());

      const docsRes = await getDocuments(token);
      if (docsRes.ok) setDocuments((await docsRes.json()).certifications || []);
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
  if (role !== 'trainer') {
    if (role === 'admin') {
      return <Navigate to="/admin" />;
    }
    return <Navigate to="/" />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewProgram({ ...newProgram, [name]: value });
  };

  const handleCreateProgram = async (e) => {
    e.preventDefault();
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;
      const response = await createTrainerProgram(newProgram, token);
      if (response.ok) {
        setNewProgram({ clientId: '', title: '', description: '', instructions: '' });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApptStatus = async (id, status) => {
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;
      await updateAppointmentStatus(id, status, token);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleWithdrawRequest = async (e) => {
    e.preventDefault();
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;
      const res = await requestWithdrawal(parseFloat(withdrawAmount), token);
      if (res.ok) {
        setWithdrawAmount('');
        setShowWithdraw(false);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;
      const formData = new FormData();
      formData.append('document', e.target.document.files[0]);
      const res = await uploadDocument(formData, token);
      if (res.ok) {
        e.target.reset();
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDoc = async (fileName) => {
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;
      const res = await deleteDocument(fileName, token);
      if (res.ok) loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="premium-page">
      <Header />
      <Container className="mt-4">
        <h2 className="title premium-title text-center">Trainer Dashboard</h2>
        <p className="text-muted text-center mb-4">Manage appointments, workout plans, earnings, and documents</p>

        <Nav variant="pills" activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4 justify-content-center gap-2">
          <Nav.Item><Nav.Link eventKey="programs" className={activeTab === 'programs' ? 'active' : ''} style={{ cursor: 'pointer' }}>Programs</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="appointments" className={activeTab === 'appointments' ? 'active' : ''} style={{ cursor: 'pointer' }}>Appointments ({appointments.length})</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="earnings" className={activeTab === 'earnings' ? 'active' : ''} style={{ cursor: 'pointer' }}>Earnings</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="documents" className={activeTab === 'documents' ? 'active' : ''} style={{ cursor: 'pointer' }}>Documents</Nav.Link></Nav.Item>
        </Nav>

        {activeTab === 'programs' && (
          <Row>
            <Col lg={6} className="mb-4">
              <Card className="glass-card border-0 h-100">
                <Card.Header className="glass-card-header py-3">Create Workout Program</Card.Header>
                <Card.Body className="p-4">
                  <Form onSubmit={handleCreateProgram}>
                    <Form.Group className="mb-3">
                      <Form.Label className="glass-label">Select Client</Form.Label>
                      <Form.Select name="clientId" value={newProgram.clientId} onChange={handleChange} required className="glass-input text-white" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <option value="" className="text-white-50 bg-dark">-- Choose Client --</option>
                        {clients.map(client => (
                          <option key={client._id} value={client._id} className="text-white bg-dark">{client.username} ({client.email})</option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label className="glass-label">Program Title</Form.Label>
                      <Form.Control type="text" name="title" placeholder="e.g. 5-Day Hypertrophy Split" value={newProgram.title} onChange={handleChange} required className="glass-input" />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label className="glass-label">Description</Form.Label>
                      <Form.Control type="text" name="description" placeholder="Focus on strength progression" value={newProgram.description} onChange={handleChange} className="glass-input" />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label className="glass-label">Instructions</Form.Label>
                      <Form.Control as="textarea" rows={4} name="instructions" placeholder="Day 1: Bench Press 3x5..." value={newProgram.instructions} onChange={handleChange} required className="glass-input" />
                    </Form.Group>
                    <Button className="glass-btn-primary w-100 mt-2" type="submit">Create Program</Button>
                  </Form>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={6} className="mb-4">
              <Card className="glass-card border-0 h-100">
                <Card.Header className="glass-card-header py-3">Assigned Programs</Card.Header>
                <Card.Body className="p-4" style={{ maxHeight: '495px', overflowY: 'auto' }}>
                  {programs.length === 0 ? (
                    <p className="text-muted text-center py-5">No programs assigned yet.</p>
                  ) : (
                    <ListGroup className="glass-list-group">
                      {programs.map(prog => (
                        <ListGroup.Item key={prog._id} className="border-0 p-3 mb-3">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <h5 className="text-white mb-0">{prog.title}</h5>
                            <span className="badge bg-info text-dark font-monospace text-uppercase small">for {prog.client?.username}</span>
                          </div>
                          <p className="text-muted mb-2 small">{prog.description}</p>
                          <small className="text-muted d-block font-monospace">Assigned on {new Date(prog.dateAssigned).toLocaleDateString()}</small>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {activeTab === 'appointments' && (
          <Row>
            <Col lg={6} className="mb-4">
              <Card className="glass-card border-0">
                <Card.Header className="glass-card-header py-3">Paid Clients & Approvals</Card.Header>
                <Card.Body className="p-4" style={{ maxHeight: '450px', overflowY: 'auto' }}>
                  {clients.length === 0 ? (
                    <p className="text-muted text-center py-5">No paid clients registered yet.</p>
                  ) : (
                    <ListGroup className="glass-list-group">
                      {clients.map(client => {
                        const status = client.userProfile?.assignedTrainerStatus || 'pending';
                        return (
                          <ListGroup.Item key={client._id} className="border-0 p-3 mb-2 d-flex justify-content-between align-items-center">
                            <div>
                              <h6 className="text-white mb-1">{client.username}</h6>
                              <small className="text-muted d-block">{client.email}</small>
                            </div>
                            <Badge bg={status === 'approved' ? 'success' : status === 'pending' ? 'warning' : 'danger'}>
                              {status === 'approved' ? 'Approved' : status === 'pending' ? 'Awaiting Approval' : 'Rejected'}
                            </Badge>
                          </ListGroup.Item>
                        );
                      })}
                    </ListGroup>
                  )}
                </Card.Body>
              </Card>
            </Col>
            <Col lg={6} className="mb-4">
              <Card className="glass-card border-0">
                <Card.Header className="glass-card-header py-3">Appointment Requests</Card.Header>
                <Card.Body className="p-4" style={{ maxHeight: '450px', overflowY: 'auto' }}>
                  {appointments.length === 0 ? (
                    <p className="text-muted text-center py-5">No appointment requests found.</p>
                  ) : (
                    <ListGroup className="glass-list-group">
                      {appointments.map(appt => (
                        <ListGroup.Item key={appt._id} className="border-0 p-3 mb-3">
                          <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <h6 className="text-white mb-0 font-monospace">{new Date(appt.date).toLocaleString()}</h6>
                            <Badge bg={appt.status === 'confirmed' ? 'success' : appt.status === 'pending' ? 'warning' : 'danger'}>{appt.status}</Badge>
                          </div>
                          <p className="mb-1 text-light small"><strong>Client:</strong> {appt.user?.username}</p>
                          {appt.notes && <p className="mb-0 text-muted small"><strong>Notes:</strong> {appt.notes}</p>}
                          {appt.status === "pending" && (
                            <div className="d-flex gap-2 mt-2">
                              <Button variant="success" size="sm" className="flex-grow-1" onClick={() => handleApptStatus(appt._id, "confirmed")}>Accept</Button>
                              <Button variant="danger" size="sm" className="flex-grow-1" onClick={() => handleApptStatus(appt._id, "cancelled")}>Reject</Button>
                            </div>
                          )}
                          {appt.status === "confirmed" && (
                            <Button variant="info" size="sm" className="mt-2" onClick={() => handleApptStatus(appt._id, "completed")}>Mark Completed</Button>
                          )}
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {activeTab === 'earnings' && (
          <Row>
            <Col lg={4} className="mb-4">
              <Card className="glass-card border-0 text-center p-4">
                <Card.Title className="text-muted small text-uppercase">Total Earned</Card.Title>
                <h2 className="rate-badge">${earnings.totalEarned}</h2>
              </Card>
            </Col>
            <Col lg={4} className="mb-4">
              <Card className="glass-card border-0 text-center p-4">
                <Card.Title className="text-muted small text-uppercase">Pending Release</Card.Title>
                <h2 className="text-warning">${earnings.pendingAmount}</h2>
              </Card>
            </Col>
            <Col lg={4} className="mb-4">
              <Card className="glass-card border-0 text-center p-4">
                <Card.Title className="text-muted small text-uppercase">Available for Withdrawal</Card.Title>
                <h2 className="text-success">${Math.max(0, earnings.totalEarned)}</h2>
                <Button className="glass-btn-primary mt-2" onClick={() => setShowWithdraw(true)}>Request Withdrawal</Button>
              </Card>
            </Col>
            <Col xs={12} className="mb-4">
              <Card className="glass-card border-0">
                <Card.Header className="glass-card-header py-3">Earnings History</Card.Header>
                <Card.Body>
                  <Table responsive className="glass-table m-0">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Source</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {earnings.earnings?.length === 0 ? (
                        <tr><td colSpan="4" className="text-center text-muted">No earnings yet</td></tr>
                      ) : (
                        earnings.earnings?.map(e => (
                          <tr key={e._id}>
                            <td>{new Date(e.date).toLocaleDateString()}</td>
                            <td>${e.amount}</td>
                            <td className="text-capitalize">{e.source}</td>
                            <td><Badge bg={e.status === 'released' ? 'success' : 'warning'}>{e.status}</Badge></td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12}>
              <Card className="glass-card border-0">
                <Card.Header className="glass-card-header py-3">Withdrawal Requests</Card.Header>
                <Card.Body>
                  <Table responsive className="glass-table m-0">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Admin Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {withdrawals.length === 0 ? (
                        <tr><td colSpan="4" className="text-center text-muted">No withdrawal requests</td></tr>
                      ) : (
                        withdrawals.map(w => (
                          <tr key={w._id}>
                            <td>{new Date(w.requestedDate).toLocaleDateString()}</td>
                            <td>${w.amount}</td>
                            <td><Badge bg={w.status === 'processed' ? 'success' : w.status === 'approved' ? 'info' : w.status === 'rejected' ? 'danger' : 'warning'}>{w.status}</Badge></td>
                            <td className="text-muted">{w.adminNotes || '-'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {activeTab === 'documents' && (
          <Row className="justify-content-center">
            <Col lg={8} className="mb-4">
              <Card className="glass-card border-0">
                <Card.Header className="glass-card-header py-3">Upload Certification Documents</Card.Header>
                <Card.Body className="p-4">
                  <Form onSubmit={handleUploadDoc}>
                    <Form.Group className="mb-3">
                      <Form.Label className="glass-label">Select Document (PDF, Image)</Form.Label>
                      <Form.Control type="file" name="document" accept=".pdf,.jpg,.jpeg,.png" required className="glass-input" />
                    </Form.Group>
                    <Button className="glass-btn-primary w-100" type="submit">Upload</Button>
                  </Form>
                  <hr className="my-4" />
                  <h6 className="text-muted mb-3">Uploaded Documents</h6>
                  {documents.length === 0 ? (
                    <p className="text-muted text-center py-3">No documents uploaded yet</p>
                  ) : (
                    <ListGroup className="glass-list-group">
                      {documents.map((doc, idx) => {
                        const fileName = doc.split('/').pop();
                        return (
                          <ListGroup.Item key={idx} className="border-0 d-flex justify-content-between align-items-center">
                            <a href={doc} target="_blank" rel="noreferrer" className="text-info">{fileName}</a>
                            <Button variant="danger" size="sm" onClick={() => handleDeleteDoc(fileName)}>Delete</Button>
                          </ListGroup.Item>
                        );
                      })}
                    </ListGroup>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}
      </Container>

      <Modal show={showWithdraw} onHide={() => setShowWithdraw(false)} centered>
        <Modal.Header closeButton><Modal.Title>Request Withdrawal</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleWithdrawRequest}>
            <Form.Group className="mb-3">
              <Form.Label>Amount ($)</Form.Label>
              <Form.Control type="number" step="0.01" min="1" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} required />
            </Form.Group>
            <Button className="glass-btn-primary w-100" type="submit">Submit Request</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
}
