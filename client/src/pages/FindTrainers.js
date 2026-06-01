import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, Modal } from 'react-bootstrap';
import { getApprovedTrainers, bookAppointment, leaveReview, checkout } from '../utils/API';
import Auth from '../utils/auth';
import Header from '../components/Header';

export default function FindTrainers() {
  const [trainers, setTrainers] = useState([]);
  const [showBook, setShowBook] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [appointment, setAppointment] = useState({ date: '', notes: '' });
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [booking, setBooking] = useState(false);

  useEffect(() => { loadTrainers(); }, []);

  const loggedIn = Auth.loggedIn();
  if (!loggedIn) return <Navigate to="/login" />;
  const role = Auth.getRole();
  if (role === 'admin') return <Navigate to="/admin" />;
  if (role === 'trainer') return <Navigate to="/trainer" />;

  const loadTrainers = async () => {
    const token = Auth.getToken();
    const response = await getApprovedTrainers(token);
    if (response.ok) setTrainers(await response.json());
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (booking) return;
    setBooking(true);
    try {
      const token = Auth.getToken();
      const paymentResponse = await checkout({ trainerId: selectedTrainer._id, amount: selectedTrainer.trainerProfile?.hourlyRate || 50 }, token);
      if (!paymentResponse.ok) { alert("Payment failed"); setBooking(false); return; }
      const response = await bookAppointment({ trainerId: selectedTrainer._id, ...appointment }, token);
      if (!response.ok) { alert("Appointment booking failed"); setBooking(false); return; }
      setShowBook(false);
      setAppointment({ date: '', notes: '' });
      alert("Payment successful! Appointment requested!");
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    }
    setBooking(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const token = Auth.getToken();
    const response = await leaveReview({ trainerId: selectedTrainer._id, ...review }, token);
    if (response.ok) {
      setShowReview(false);
      setReview({ rating: 5, comment: '' });
      alert("Review submitted!");
    }
  };

  return (
    <div className="premium-page">
      <Header />
      <Container className="mt-4">
        <h2 className="title premium-title text-center">Find a Trainer</h2>
        <p className="text-muted text-center mb-5">Connect with certified personal trainers</p>
        <Row className="mt-4 justify-content-center">
          {trainers.length === 0 ? (
            <Col md={6} className="text-center mt-5">
              <div className="glass-card p-5"><h3>No Trainers Available</h3><p className="text-muted">Check back later.</p></div>
            </Col>
          ) : (
            trainers.map((trainer) => (
              <Col lg={4} md={6} key={trainer._id} className="mb-4 d-flex">
                <Card className="glass-card w-100 border-0">
                  <Card.Body className="d-flex flex-column p-4">
                    <Card.Title className="fs-3 fw-bold mb-1 text-white">{trainer.username}</Card.Title>
                    <Card.Subtitle className="mb-3 text-info">{trainer.email}</Card.Subtitle>
                    <Card.Text className="flex-grow-1">
                      <div className="mb-3">
                        <strong className="d-block mb-2 text-muted">Specializations:</strong>
                        <div>{trainer.trainerProfile?.specializations?.length > 0 ? trainer.trainerProfile.specializations.map((spec, i) => <span key={i} className="spec-pill">{spec}</span>) : <span className="spec-pill">General Fitness</span>}</div>
                      </div>
                      <div className="mt-4 d-flex align-items-baseline justify-content-between">
                        <span className="text-muted">Hourly Rate:</span>
                        <span className="rate-badge">${trainer.trainerProfile?.hourlyRate || 50}<small className="text-muted fs-6">/hr</small></span>
                      </div>
                    </Card.Text>
                    <div className="d-flex gap-2 mt-4">
                      <Button className="glass-btn-primary flex-grow-1" onClick={() => { setSelectedTrainer(trainer); setShowBook(true); }}>Book Session</Button>
                      <Button className="glass-btn-outline" onClick={() => { setSelectedTrainer(trainer); setShowReview(true); }}>Review</Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))
          )}
        </Row>
      </Container>

      <Modal show={showBook} onHide={() => setShowBook(false)} dialogClassName="glass-modal" centered>
        <Modal.Header closeButton><Modal.Title>Book with {selectedTrainer?.username}</Modal.Title></Modal.Header>
        <Modal.Body className="p-4">
          <Form onSubmit={handleBookSubmit}>
            <Form.Group className="mb-3">
              <Form.Label className="glass-label">Date & Time</Form.Label>
              <Form.Control type="datetime-local" value={appointment.date} onChange={(e) => setAppointment({ ...appointment, date: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="glass-label">Notes for Trainer</Form.Label>
              <Form.Control as="textarea" rows={3} placeholder="Your goals..." value={appointment.notes} onChange={(e) => setAppointment({ ...appointment, notes: e.target.value })} />
            </Form.Group>
            <hr />
            <p className="text-muted small">Amount to be charged: <strong className="rate-badge">${selectedTrainer?.trainerProfile?.hourlyRate || 50}</strong></p>
            <p className="text-muted small">Payment will be held in escrow until the appointment is completed.</p>
            <Button className="glass-btn-primary w-100 mt-3" type="submit" disabled={booking}>{booking ? 'Processing...' : 'Pay & Request Appointment'}</Button>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showReview} onHide={() => setShowReview(false)} dialogClassName="glass-modal" centered>
        <Modal.Header closeButton><Modal.Title>Review {selectedTrainer?.username}</Modal.Title></Modal.Header>
        <Modal.Body className="p-4">
          <Form onSubmit={handleReviewSubmit}>
            <Form.Group className="mb-3">
              <Form.Label className="glass-label">Rating (1-5)</Form.Label>
              <Form.Control type="number" min="1" max="5" value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="glass-label">Comment</Form.Label>
              <Form.Control as="textarea" rows={3} placeholder="Your feedback..." value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
            </Form.Group>
            <Button className="glass-btn-primary w-100 mt-2" type="submit">Submit Review</Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
}
