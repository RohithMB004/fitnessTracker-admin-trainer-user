import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, ListGroup } from 'react-bootstrap';
import { getMessages, sendMessage, getApprovedTrainers, getTrainerClients } from '../utils/API';
import Auth from '../utils/auth';
import Header from '../components/Header';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [newMessage, setNewMessage] = useState('');

  const currentUser = Auth.loggedIn() ? Auth.getProfile().data : null;
  const isTrainer = Auth.loggedIn() ? Auth.getRole() === 'trainer' : false;

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = Auth.loggedIn() ? Auth.getToken() : null;
        if (!token) return;

        const msgRes = await getMessages(token);
        if (msgRes.ok) setMessages(await msgRes.json());

        // Load contacts based on role
        if (isTrainer) {
          const clientsRes = await getTrainerClients(token);
          if (clientsRes.ok) setContacts(await clientsRes.json());
        } else {
          const trainersRes = await getApprovedTrainers(token);
          if (trainersRes.ok) setContacts(await trainersRes.json());
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
  }, [isTrainer]);

  const loggedIn = Auth.loggedIn();

  if (!loggedIn) {
    return <Navigate to="/login" />;
  }

  const loadDataManual = async () => {
    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;

      const msgRes = await getMessages(token);
      if (msgRes.ok) setMessages(await msgRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!selectedContact || !newMessage.trim()) return;

    try {
      const token = Auth.loggedIn() ? Auth.getToken() : null;
      if (!token) return;

      const response = await sendMessage({ receiverId: selectedContact._id, text: newMessage }, token);
      if (response.ok) {
        setNewMessage('');
        loadDataManual();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredMessages = messages.filter(
    (msg) => 
      selectedContact &&
      ((msg.sender._id === selectedContact._id && msg.receiver._id === currentUser._id) ||
       (msg.receiver._id === selectedContact._id && msg.sender._id === currentUser._id))
  );

  return (
    <div className="premium-page">
      <Header />
      <Container className="mt-4">
        <h2 className="title premium-title text-center">Messages</h2>
        <p className="text-muted text-center mb-5">Connect directly with your trainers or clients in real-time</p>
        
        <Row className="mt-4">
          {/* Contacts Panel */}
          <Col md={4} className="mb-4">
            <Card className="glass-card h-100 border-0">
              <Card.Header className="glass-card-header py-3">
                💬 {isTrainer ? "My Clients" : "Personal Trainers"}
              </Card.Header>
              <Card.Body className="p-3">
                <ListGroup variant="flush" className="glass-list-group">
                  {contacts.length === 0 ? (
                    <p className="text-muted text-center py-4">No contacts found</p>
                  ) : (
                    contacts.map(contact => (
                      <ListGroup.Item 
                        key={contact._id} 
                        action 
                        active={selectedContact?._id === contact._id}
                        onClick={() => setSelectedContact(contact)}
                        className="border-0 px-3 py-2"
                      >
                        <div className="d-flex align-items-center justify-content-between">
                          <span className="fw-semibold">{contact.username}</span>
                          <span className="small text-info">{contact.role === 'trainer' ? 'Trainer' : 'Client'}</span>
                        </div>
                      </ListGroup.Item>
                    ))
                  )}
                </ListGroup>
              </Card.Body>
            </Card>
          </Col>

          {/* Chat Window Panel */}
          <Col md={8} className="mb-4">
            <Card className="glass-card h-100 border-0 d-flex flex-column" style={{ minHeight: '500px' }}>
              <Card.Header className="glass-card-header py-3">
                {selectedContact ? `👤 Chat with ${selectedContact.username}` : "💬 Select a contact to start"}
              </Card.Header>
              
              <Card.Body 
                className="p-4 flex-grow-1" 
                style={{ maxHeight: '420px', overflowY: 'auto' }}
              >
                {!selectedContact ? (
                  <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted mt-5">
                    <span style={{ fontSize: '3rem' }}>💬</span>
                    <p className="mt-2 text-center">Select an approved contact from the left pane to view conversation and message history.</p>
                  </div>
                ) : filteredMessages.length === 0 ? (
                  <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted mt-5">
                    <span>✨</span>
                    <p className="mt-2 text-center">No messages yet. Send a greeting to start the conversation!</p>
                  </div>
                ) : (
                  filteredMessages.map(msg => {
                    const isMine = msg.sender._id === currentUser._id;
                    return (
                      <div 
                        key={msg._id} 
                        className={`d-flex mb-3 ${isMine ? 'justify-content-end' : 'justify-content-start'}`}
                      >
                        <div 
                          className={`p-3 ${isMine ? 'chat-bubble-mine' : 'chat-bubble-other'}`}
                          style={{ maxWidth: '70%' }}
                        >
                          <p className="mb-1">{msg.text}</p>
                          <small 
                            className="d-block text-end" 
                            style={{ fontSize: '0.7em', opacity: 0.7 }}
                          >
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </small>
                        </div>
                      </div>
                    );
                  })
                )}
              </Card.Body>

              <Card.Footer className="bg-transparent border-0 p-3">
                <Form onSubmit={handleSend} className="d-flex gap-2">
                  <Form.Control 
                    type="text" 
                    placeholder="Type a message..." 
                    value={newMessage} 
                    onChange={(e) => setNewMessage(e.target.value)}
                    disabled={!selectedContact}
                    className="glass-input"
                  />
                  <Button 
                    className="glass-btn-primary px-4" 
                    type="submit" 
                    disabled={!selectedContact || !newMessage.trim()}
                  >
                    Send
                  </Button>
                </Form>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
