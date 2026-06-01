import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Row, Col, Table, Button, Badge, Card, Nav, Form, ListGroup } from 'react-bootstrap';
import { 
  getAdminStats, 
  getAllUsers, 
  approveTrainer, 
  rejectTrainer, 
  deleteUser, 
  getAllPrograms, 
  deleteProgram, 
  getUserActivities, 
  getAllTransactions, 
  updateTransactionStatus,
  getAllTrainerAssignments,
  approveTrainerAssignment,
  rejectTrainerAssignment,
  getAllWithdrawals,
  updateWithdrawalStatus,
  getAllDisputes,
  updateDisputeStatus
} from '../utils/API';
import Auth from '../utils/auth';
import Header from '../components/Header';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [userActivities, setUserActivities] = useState(null);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [resolutionText, setResolutionText] = useState({});

  const loadDashboardData = async () => {
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;

      const statsRes = await getAdminStats(token);
      if (statsRes.ok) setStats(await statsRes.json());

      const usersRes = await getAllUsers(token);
      if (usersRes.ok) setUsers(await usersRes.json());

      const programsRes = await getAllPrograms(token);
      if (programsRes.ok) setPrograms(await programsRes.json());

      const transactionsRes = await getAllTransactions(token);
      if (transactionsRes.ok) setTransactions(await transactionsRes.json());

      const assignmentsRes = await getAllTrainerAssignments(token);
      if (assignmentsRes.ok) setAssignments(await assignmentsRes.json());

      const withdrawalsRes = await getAllWithdrawals(token);
      if (withdrawalsRes.ok) setWithdrawals(await withdrawalsRes.json());

      const disputesRes = await getAllDisputes(token);
      if (disputesRes.ok) setDisputes(await disputesRes.json());
    } catch (err) {
      console.error("Error loading admin dashboard data:", err);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loggedIn = Auth.loggedIn();

  if (!loggedIn) {
    return <Navigate to="/login" />;
  }

  const role = Auth.getRole();
  if (role !== 'admin') {
    if (role === 'trainer') {
      return <Navigate to="/trainer" />;
    }
    return <Navigate to="/" />;
  }

  const handleApprove = async (userId) => {
    const token = Auth.getToken();
    const res = await approveTrainer(userId, token);
    if (res.ok) { alert("Trainer approved!"); loadDashboardData(); }
  };

  const handleReject = async (userId) => {
    const token = Auth.getToken();
    const res = await rejectTrainer(userId, token);
    if (res.ok) { alert("Trainer rejected."); loadDashboardData(); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Delete this account permanently?")) return;
    const token = Auth.getToken();
    const res = await deleteUser(userId, token);
    if (res.ok) {
      alert("User deleted.");
      if (selectedUserId === userId) { setSelectedUserId(''); setUserActivities(null); }
      loadDashboardData();
    }
  };

  const handleDeleteProgram = async (programId) => {
    if (!window.confirm("Delete this program?")) return;
    const token = Auth.getToken();
    const res = await deleteProgram(programId, token);
    if (res.ok) { alert("Program deleted!"); loadDashboardData(); }
  };

  const handleTransactionStatusUpdate = async (txnId, newStatus) => {
    const token = Auth.getToken();
    const res = await updateTransactionStatus(txnId, newStatus, token);
    if (res.ok) { alert(`Transaction: ${newStatus}`); loadDashboardData(); }
  };

  const handleMonitorUserChange = async (userId) => {
    setSelectedUserId(userId);
    if (!userId) { setUserActivities(null); return; }
    setLoadingActivities(true);
    const token = Auth.getToken();
    const res = await getUserActivities(userId, token);
    if (res.ok) setUserActivities(await res.json());
    setLoadingActivities(false);
  };

  const handlePrintReport = () => { window.print(); };

  const handleApproveAssignment = async (profileId) => {
    const token = Auth.getToken();
    const res = await approveTrainerAssignment(profileId, token);
    if (res.ok) { alert("Assignment approved!"); loadDashboardData(); }
  };

  const handleRejectAssignment = async (profileId) => {
    const token = Auth.getToken();
    const res = await rejectTrainerAssignment(profileId, token);
    if (res.ok) { alert("Assignment rejected."); loadDashboardData(); }
  };

  const handleWithdrawalStatus = async (id, status) => {
    const token = Auth.getToken();
    const res = await updateWithdrawalStatus(id, status, token);
    if (res.ok) { alert(`Withdrawal ${status}`); loadDashboardData(); }
  };

  const handleDisputeStatus = async (id, status) => {
    const token = Auth.getToken();
    const res = await updateDisputeStatus(id, status, token, resolutionText[id] || '');
    if (res.ok) { alert(`Dispute ${status}`); loadDashboardData(); }
  };

  const getStatusBadge = (status) => {
    const colors = { completed: 'success', held: 'info', released: 'primary', disputed: 'danger', refunded: 'secondary', pending: 'warning' };
    return <Badge bg={colors[status] || 'warning'}>{status}</Badge>;
  };

  return (
    <div className="premium-page">
      <Header />
      <Container className="mt-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 gap-3">
          <div>
            <h2 className="title premium-title mb-1 text-center text-md-start">Admin Dashboard</h2>
            <p className="text-muted text-center text-md-start mb-0">FitTrack Central Control Panel & Activity Audit Suite</p>
          </div>
          <Button onClick={handlePrintReport} className="glass-btn-primary d-print-none">Export PDF / Print Report</Button>
        </div>

        <Nav variant="pills" activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4 justify-content-center justify-content-md-start gap-2 d-print-none">
          <Nav.Item><Nav.Link eventKey="overview" style={{ cursor: 'pointer' }}>Overview</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="users" style={{ cursor: 'pointer' }}>Users ({users.length})</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="programs" style={{ cursor: 'pointer' }}>Programs ({programs.length})</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="assignments" style={{ cursor: 'pointer' }}>Assignments ({assignments.length})</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="monitor" style={{ cursor: 'pointer' }}>Progress Monitor</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="payments" style={{ cursor: 'pointer' }}>Transactions ({transactions.length})</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="withdrawals" style={{ cursor: 'pointer' }}>Withdrawals ({withdrawals.length})</Nav.Link></Nav.Item>
          <Nav.Item><Nav.Link eventKey="disputes" style={{ cursor: 'pointer' }}>Disputes ({disputes.length})</Nav.Link></Nav.Item>
        </Nav>

        {activeTab === 'overview' && stats && (
          <div className="animate-fade-in">
            <Row className="mb-4">
              <Col lg={3} sm={6} className="mb-3">
                <Card className="glass-card text-center border-0 p-3 h-100">
                  <Card.Body><Card.Title className="text-muted small text-uppercase">Gross Payments</Card.Title>
                    <h2 className="rate-badge mb-1">${stats.payments?.totalVolume || 0}</h2>
                    <small className="text-info">{stats.payments?.totalCount || 0} txns</small>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={3} sm={6} className="mb-3">
                <Card className="glass-card text-center border-0 p-3 h-100">
                  <Card.Body><Card.Title className="text-muted small text-uppercase">Accounts</Card.Title>
                    <h2 className="text-white mb-1 fw-bold">{stats.users?.totalUsers + stats.users?.totalTrainers + stats.users?.totalAdmins || 0}</h2>
                    <small className="text-muted">{stats.users?.totalUsers} Clients | {stats.users?.totalTrainers} Trainers</small>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={3} sm={6} className="mb-3">
                <Card className="glass-card text-center border-0 p-3 h-100">
                  <Card.Body><Card.Title className="text-muted small text-uppercase">Pending Approvals</Card.Title>
                    <h2 className="text-danger mb-1 fw-bold">{stats.users?.pendingTrainers || 0}</h2>
                    <small className="text-muted">Trainers</small>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={3} sm={6} className="mb-3">
                <Card className="glass-card text-center border-0 p-3 h-100">
                  <Card.Body><Card.Title className="text-muted small text-uppercase">Open Items</Card.Title>
                    <h2 className="text-warning mb-1 fw-bold">W:{stats.pendingWithdrawals || 0} D:{stats.openDisputes || 0}</h2>
                    <small className="text-muted">Withdrawals | Disputes</small>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
            <Row>
              <Col lg={7} className="mb-4">
                <Card className="glass-card border-0 p-4 h-100">
                  <Card.Header className="glass-card-header bg-transparent px-0 pt-0">System Services</Card.Header>
                  <Card.Body className="px-0 py-3">
                    <Table responsive className="glass-table m-0">
                      <thead><tr><th>Service</th><th>Status</th><th>Info</th></tr></thead>
                      <tbody>
                        <tr><td className="fw-semibold text-white">API Gateway</td><td><Badge bg="success">Operational</Badge></td><td className="text-muted">Running</td></tr>
                        <tr><td className="fw-semibold text-white">Database</td><td><Badge bg="success">Connected</Badge></td><td className="text-muted">MongoDB</td></tr>
                        <tr><td className="fw-semibold text-white">Payment Portal</td><td><Badge bg="info">Mock Active</Badge></td><td className="text-muted">Escrow System</td></tr>
                        <tr><td className="fw-semibold text-white">Reminder Scheduler</td><td><Badge bg="success">Active</Badge></td><td className="text-muted">node-schedule</td></tr>
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>
              <Col lg={5} className="mb-4">
                <Card className="glass-card border-0 p-4 h-100">
                  <Card.Header className="glass-card-header bg-transparent px-0 pt-0">Activity Logs</Card.Header>
                  <Card.Body className="px-0 py-3">
                    <ListGroup variant="flush" className="glass-list-group">
                      <ListGroup.Item className="d-flex justify-content-between bg-transparent border-0 px-0"><span>Cardio</span><Badge bg="info">{stats.activities?.totalCardio || 0}</Badge></ListGroup.Item>
                      <ListGroup.Item className="d-flex justify-content-between bg-transparent border-0 px-0"><span>Resistance</span><Badge bg="primary">{stats.activities?.totalResistance || 0}</Badge></ListGroup.Item>
                      <ListGroup.Item className="d-flex justify-content-between bg-transparent border-0 px-0"><span>Nutrition Logs</span><Badge bg="success">{stats.activities?.totalNutrition || 0}</Badge></ListGroup.Item>
                    </ListGroup>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </div>
        )}

        {activeTab === 'users' && (
          <Card className="glass-card border-0 p-4 animate-fade-in">
            <Card.Header className="glass-card-header bg-transparent px-0 pt-0 d-flex justify-content-between">
              <span>Accounts Directory</span>
              <Badge bg="dark">Total: {users.length}</Badge>
            </Card.Header>
            <Card.Body className="px-0 py-3">
              <Table responsive hover className="glass-table m-0">
                <thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Specializations / Rates</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td className="fw-semibold text-white">{user.username}</td>
                      <td className="text-info">{user.email}</td>
                      <td><span className={`badge text-uppercase`} style={{ backgroundColor: user.role === 'admin' ? 'rgba(235,64,52,0.15)' : user.role === 'trainer' ? 'rgba(135,206,250,0.15)' : 'rgba(179,241,44,0.15)', color: user.role === 'admin' ? '#eb4034' : user.role === 'trainer' ? 'lightskyblue' : 'var(--main-color)' }}>{user.role}</span></td>
                      <td>{user.role === 'trainer' ? <div>{user.trainerProfile?.specializations?.map((s,i) => <span key={i} className="spec-pill me-1">{s}</span>) || <span className="spec-pill">General</span>}<small className="text-white-50 ms-2">${user.trainerProfile?.hourlyRate || 50}/hr</small></div> : <span className="text-muted small">-</span>}</td>
                      <td><Badge bg={user.status === 'approved' ? 'success' : user.status === 'pending_approval' ? 'warning' : 'danger'}>{user.status}</Badge></td>
                      <td>
                        {user.role === 'trainer' && user.status === 'pending_approval' && <><Button variant="success" size="sm" className="me-1" onClick={() => handleApprove(user._id)}>Approve</Button><Button variant="danger" size="sm" onClick={() => handleReject(user._id)}>Reject</Button></>}
                        {user.role !== 'admin' && <Button variant="outline-danger" size="sm" className="ms-1" onClick={() => handleDeleteUser(user._id)}>Delete</Button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        )}

        {activeTab === 'programs' && (
          <Card className="glass-card border-0 p-4 animate-fade-in">
            <Card.Header className="glass-card-header bg-transparent px-0 pt-0">Workout Programs Library</Card.Header>
            <Card.Body className="px-0 py-3">
              {programs.length === 0 ? <p className="text-muted text-center py-5">No programs created yet.</p> : (
                <Table responsive hover className="glass-table m-0">
                  <thead><tr><th>Title</th><th>Client</th><th>Trainer</th><th>Description</th><th>Date</th><th>Actions</th></tr></thead>
                  <tbody>{programs.map(p => (
                    <tr key={p._id}><td className="fw-semibold text-white">{p.title}</td><td className="text-info">{p.client?.username || 'Unknown'}</td><td className="text-warning">{p.trainer?.username || 'Unknown'}</td><td className="small text-light">{p.description}</td><td className="font-monospace small">{new Date(p.dateAssigned).toLocaleDateString()}</td><td><Button variant="danger" size="sm" onClick={() => handleDeleteProgram(p._id)}>Delete</Button></td></tr>
                  ))}</tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        )}

        {activeTab === 'monitor' && (
          <div className="animate-fade-in">
            <Card className="glass-card border-0 p-4 mb-4">
              <Card.Header className="glass-card-header bg-transparent px-0 pt-0">Client Activity Monitor</Card.Header>
              <Card.Body className="px-0 py-3">
                <Form.Group><Form.Label className="glass-label">Select Client</Form.Label>
                  <Form.Select value={selectedUserId} onChange={(e) => handleMonitorUserChange(e.target.value)} className="glass-input text-white bg-dark">
                    <option value="">-- Select --</option>
                    {users.filter(u => u.role === 'user').map(u => <option key={u._id} value={u._id}>{u.username} ({u.email})</option>)}
                  </Form.Select>
                </Form.Group>
              </Card.Body>
            </Card>
            {loadingActivities && <p className="text-center text-info py-5">Loading...</p>}
            {!loadingActivities && selectedUserId && userActivities && (
              <div>
                <Row><Col lg={6} className="mb-4"><Card className="glass-card border-0 p-4"><Card.Header className="glass-card-header bg-transparent px-0 pt-0">Cardio</Card.Header><Card.Body className="px-0 py-3">
                  {userActivities.cardio?.length === 0 ? <p className="text-muted text-center">No cardio</p> : <Table responsive className="glass-table m-0"><thead><tr><th>Date</th><th>Name</th><th>Distance</th><th>Duration</th></tr></thead><tbody>{userActivities.cardio.map(c => <tr key={c._id}><td className="font-monospace small">{new Date(c.date).toLocaleDateString()}</td><td className="text-white">{c.name}</td><td>{c.distance} mi</td><td>{c.duration} mins</td></tr>)}</tbody></Table>}
                </Card.Body></Card></Col>
                <Col lg={6} className="mb-4"><Card className="glass-card border-0 p-4"><Card.Header className="glass-card-header bg-transparent px-0 pt-0">Resistance</Card.Header><Card.Body className="px-0 py-3">
                  {userActivities.resistance?.length === 0 ? <p className="text-muted text-center">No resistance</p> : <Table responsive className="glass-table m-0"><thead><tr><th>Date</th><th>Exercise</th><th>Weight</th><th>Sets</th><th>Reps</th></tr></thead><tbody>{userActivities.resistance.map(r => <tr key={r._id}><td className="font-monospace small">{new Date(r.date).toLocaleDateString()}</td><td className="text-white">{r.name}</td><td>{r.weight} lbs</td><td>{r.sets}</td><td>{r.reps}</td></tr>)}</tbody></Table>}
                </Card.Body></Card></Col></Row>
                <Card className="glass-card border-0 p-4 mb-4"><Card.Header className="glass-card-header bg-transparent px-0 pt-0">Nutrition</Card.Header><Card.Body className="px-0 py-3">
                  {userActivities.nutrition?.length === 0 ? <p className="text-muted text-center">No nutrition logs</p> : <Table responsive className="glass-table m-0"><thead><tr><th>Date</th><th>Food</th><th>Calories</th><th>Protein</th><th>Carbs</th><th>Fat</th></tr></thead><tbody>{userActivities.nutrition.map(n => <tr key={n._id}><td className="font-monospace small">{new Date(n.date).toLocaleDateString()}</td><td className="text-white fw-bold">{n.foodItem}</td><td className="text-warning">{n.calories}</td><td>{n.protein}g</td><td>{n.carbs}g</td><td>{n.fat}g</td></tr>)}</tbody></Table>}
                </Card.Body></Card>
              </div>
            )}
          </div>
        )}

        {activeTab === 'payments' && (
          <Card className="glass-card border-0 p-4 animate-fade-in">
            <Card.Header className="glass-card-header bg-transparent px-0 pt-0">Transactions & Payment Management</Card.Header>
            <Card.Body className="px-0 py-3">
              {transactions.length === 0 ? <p className="text-muted text-center py-5">No transactions yet.</p> : (
                <Table responsive hover className="glass-table m-0">
                  <thead><tr><th>ID</th><th>Date</th><th>Client</th><th>Trainer</th><th>Amount</th><th>Invoice</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>{transactions.map(txn => (
                    <tr key={txn._id}>
                      <td className="font-monospace small text-muted">{txn._id.slice(-6)}</td>
                      <td className="small">{new Date(txn.date).toLocaleDateString()}</td>
                      <td className="text-white">{txn.user?.username || 'Unknown'}</td>
                      <td className="text-info">{txn.trainer?.username || 'Unknown'}</td>
                      <td className="rate-badge font-monospace">${txn.amount}</td>
                      <td className="small">{txn.invoiceNumber || '-'}</td>
                      <td>{getStatusBadge(txn.status)}</td>
                      <td>
                        {txn.status === 'held' && <Button variant="success" size="sm" className="me-1" onClick={() => handleTransactionStatusUpdate(txn._id, 'released')}>Release</Button>}
                        {txn.status !== 'refunded' && txn.status !== 'disputed' && <Button variant="outline-danger" size="sm" className="me-1" onClick={() => handleTransactionStatusUpdate(txn._id, 'disputed')}>Flag Dispute</Button>}
                        {txn.status === 'disputed' && <Button variant="outline-success" size="sm" className="me-1" onClick={() => handleTransactionStatusUpdate(txn._id, 'released')}>Resolve</Button>}
                        {txn.status !== 'refunded' && <Button variant="danger" size="sm" onClick={() => handleTransactionStatusUpdate(txn._id, 'refunded')}>Refund</Button>}
                      </td>
                    </tr>
                  ))}</tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        )}

        {activeTab === 'assignments' && (
          <Card className="glass-card border-0 p-4 animate-fade-in">
            <Card.Header className="glass-card-header bg-transparent px-0 pt-0 d-flex justify-content-between">
              <span>Trainer Assignments</span>
              <Badge bg="dark">Total: {assignments.length}</Badge>
            </Card.Header>
            <Card.Body className="px-0 py-3">
              {assignments.length === 0 ? <p className="text-muted text-center py-5">No assignments yet.</p> : (
                <Table responsive hover className="glass-table m-0">
                  <thead><tr><th>Client</th><th>Email</th><th>Trainer</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>{assignments.map(a => (
                    <tr key={a._id}>
                      <td className="fw-semibold text-white">{a.user?.username || 'Unknown'}</td>
                      <td className="text-info">{a.user?.email || 'N/A'}</td>
                      <td className="text-warning">{a.assignedTrainer?.username || 'Unknown'}</td>
                      <td><Badge bg={a.assignedTrainerStatus === 'approved' ? 'success' : a.assignedTrainerStatus === 'pending' ? 'warning' : 'danger'}>{a.assignedTrainerStatus}</Badge></td>
                      <td>{a.assignedTrainerStatus !== 'approved' && <Button variant="success" size="sm" className="me-1" onClick={() => handleApproveAssignment(a._id)}>Approve</Button>}
                        {a.assignedTrainerStatus !== 'rejected' && <Button variant="danger" size="sm" onClick={() => handleRejectAssignment(a._id)}>Reject</Button>}
                      </td>
                    </tr>
                  ))}</tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        )}

        {activeTab === 'withdrawals' && (
          <Card className="glass-card border-0 p-4 animate-fade-in">
            <Card.Header className="glass-card-header bg-transparent px-0 pt-0">Withdrawal Requests</Card.Header>
            <Card.Body className="px-0 py-3">
              {withdrawals.length === 0 ? <p className="text-muted text-center py-5">No withdrawal requests.</p> : (
                <Table responsive hover className="glass-table m-0">
                  <thead><tr><th>Date</th><th>Trainer</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>{withdrawals.map(w => (
                    <tr key={w._id}>
                      <td className="small">{new Date(w.requestedDate).toLocaleDateString()}</td>
                      <td className="text-white">{w.trainer?.username || 'Unknown'}</td>
                      <td className="rate-badge">${w.amount}</td>
                      <td><Badge bg={w.status === 'processed' ? 'success' : w.status === 'approved' ? 'info' : w.status === 'rejected' ? 'danger' : 'warning'}>{w.status}</Badge></td>
                      <td>
                        {w.status === 'pending' && <><Button variant="success" size="sm" className="me-1" onClick={() => handleWithdrawalStatus(w._id, 'approved')}>Approve</Button><Button variant="danger" size="sm" onClick={() => handleWithdrawalStatus(w._id, 'rejected')}>Reject</Button></>}
                        {w.status === 'approved' && <Button variant="primary" size="sm" onClick={() => handleWithdrawalStatus(w._id, 'processed')}>Mark Processed</Button>}
                      </td>
                    </tr>
                  ))}</tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        )}

        {activeTab === 'disputes' && (
          <Card className="glass-card border-0 p-4 animate-fade-in">
            <Card.Header className="glass-card-header bg-transparent px-0 pt-0">Dispute Resolution Center</Card.Header>
            <Card.Body className="px-0 py-3">
              {disputes.length === 0 ? <p className="text-muted text-center py-5">No disputes filed.</p> : (
                <Table responsive hover className="glass-table m-0">
                  <thead><tr><th>Date</th><th>Client</th><th>Trainer</th><th>Reason</th><th>Description</th><th>Status</th><th>Resolution</th><th>Actions</th></tr></thead>
                  <tbody>{disputes.map(d => (
                    <tr key={d._id}>
                      <td className="small">{new Date(d.createdAt).toLocaleDateString()}</td>
                      <td className="text-white">{d.user?.username}</td>
                      <td className="text-info">{d.trainer?.username}</td>
                      <td className="text-warning">{d.reason}</td>
                      <td className="small text-muted" style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.description}</td>
                      <td><Badge bg={d.status === 'resolved' ? 'success' : d.status === 'closed' ? 'secondary' : d.status === 'investigating' ? 'info' : 'danger'}>{d.status}</Badge></td>
                      <td className="small text-muted">{d.resolution || '-'}</td>
                      <td>
                        <Form.Control size="sm" type="text" placeholder="Resolution note" className="mb-1" style={{ minWidth: '120px' }} value={resolutionText[d._id] || ''} onChange={(e) => setResolutionText({...resolutionText, [d._id]: e.target.value})} />
                        {d.status === 'open' && <Button variant="info" size="sm" className="me-1" onClick={() => handleDisputeStatus(d._id, 'investigating')}>Investigate</Button>}
                        {(d.status === 'open' || d.status === 'investigating') && <Button variant="success" size="sm" className="me-1" onClick={() => handleDisputeStatus(d._id, 'resolved')}>Resolve</Button>}
                        {(d.status === 'open' || d.status === 'investigating') && <Button variant="secondary" size="sm" onClick={() => handleDisputeStatus(d._id, 'closed')}>Close</Button>}
                      </td>
                    </tr>
                  ))}</tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        )}
      </Container>
    </div>
  );
}
