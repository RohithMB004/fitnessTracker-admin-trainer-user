export const getMe = (token) => {
  return fetch('/api/user/me', {
    headers: {
      'Content-Type': 'application/json',
      authorization: `Bearer ${token}`,
    },
  });
};

export const createUser = (userData) => {
  return fetch("/api/user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
};

export const loginUser = (userData) => {
  return fetch("/api/user/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
};

export const createCardio = (cardioData, token) => {
  return fetch("/api/exercise/cardio", {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(cardioData)
  })
}

export const createResistance = (resistanceData, token) => {
  return fetch("/api/exercise/resistance", {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(resistanceData)
  })
}

export const getCardioById = (cardioId, token) => {
  return fetch(`/api/exercise/cardio/${cardioId}`, {
    headers: {
      'Content-Type': 'application/json',
      authorization: `Bearer ${token}`,
    }
  })
}

export const getResistanceById = (resistanceId, token) => {
  return fetch(`/api/exercise/resistance/${resistanceId}`, {
    headers: {
      'Content-Type': 'application/json',
      authorization: `Bearer ${token}`,
    }
  })
}

export const deleteCardio = (cardioId, token) => {
  return fetch(`/api/exercise/cardio/${cardioId}`, {
    method: "DELETE",
    headers: {
      authorization: `Bearer ${token}`,
    }
  })
}

export const deleteResistance = (resistanceId, token) => {
  return fetch(`/api/exercise/resistance/${resistanceId}`, {
    method: "DELETE",
    headers: {
      authorization: `Bearer ${token}`,
    }
  })
}

export const getAdminStats = (token) => {
  return fetch("/api/admin/stats", {
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const getAllUsers = (token) => {
  return fetch("/api/admin/users", {
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const approveTrainer = (userId, token) => {
  return fetch(`/api/admin/trainers/${userId}/approve`, {
    method: "PUT",
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const rejectTrainer = (userId, token) => {
  return fetch(`/api/admin/trainers/${userId}/reject`, {
    method: "PUT",
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const deleteUser = (userId, token) => {
  return fetch(`/api/admin/users/${userId}`, {
    method: "DELETE",
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const getUserActivities = (userId, token) => {
  return fetch(`/api/admin/users/${userId}/activities`, {
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const getAllPrograms = (token) => {
  return fetch("/api/admin/programs", {
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const deleteProgram = (programId, token) => {
  return fetch(`/api/admin/programs/${programId}`, {
    method: "DELETE",
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const getAllTransactions = (token) => {
  return fetch("/api/admin/transactions", {
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const updateTransactionStatus = (transactionId, status, token) => {
  return fetch(`/api/admin/transactions/${transactionId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status })
  });
}

export const getAllTrainerAssignments = (token) => {
  return fetch("/api/admin/assignments", {
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const approveTrainerAssignment = (profileId, token) => {
  return fetch(`/api/admin/assignments/${profileId}/approve`, {
    method: "PUT",
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const rejectTrainerAssignment = (profileId, token) => {
  return fetch(`/api/admin/assignments/${profileId}/reject`, {
    method: "PUT",
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const getAllWithdrawals = (token) => {
  return fetch("/api/admin/withdrawals", {
    headers: { authorization: `Bearer ${token}` }
  });
}

export const updateWithdrawalStatus = (withdrawalId, status, token, adminNotes) => {
  return fetch(`/api/admin/withdrawals/${withdrawalId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status, adminNotes })
  });
}

export const getAllDisputes = (token) => {
  return fetch("/api/admin/disputes", {
    headers: { authorization: `Bearer ${token}` }
  });
}

export const updateDisputeStatus = (disputeId, status, token, resolution) => {
  return fetch(`/api/admin/disputes/${disputeId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status, resolution })
  });
}

export const getTrainerClients = (token) => {
  return fetch("/api/trainer/clients", {
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const getTrainerPrograms = (token) => {
  return fetch("/api/trainer/programs", {
    headers: {
      authorization: `Bearer ${token}`,
    }
  });
}

export const createTrainerProgram = (programData, token) => {
  return fetch("/api/trainer/programs", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(programData)
  });
}

export const getApprovedTrainers = (token) => {
  return fetch("/api/user/trainers", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const bookAppointment = (appointmentData, token) => {
  return fetch("/api/user/appointments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(appointmentData)
  });
}

export const getUserAppointments = (token) => {
  return fetch("/api/user/appointments", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const getMyPrograms = (token) => {
  return fetch("/api/user/programs", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const leaveReview = (reviewData, token) => {
  return fetch("/api/user/reviews", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(reviewData)
  });
}

export const logNutrition = (nutritionData, token) => {
  return fetch("/api/user/nutrition", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(nutritionData)
  });
}

export const getNutritionLogs = (token) => {
  return fetch("/api/user/nutrition", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const getTrainerAppointments = (token) => {
  return fetch("/api/trainer/appointments", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const updateAppointmentStatus = (appointmentId, status, token) => {
  return fetch(`/api/trainer/appointments/${appointmentId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status })
  });
}

export const getMessages = (token) => {
  return fetch("/api/messages", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const sendMessage = (messageData, token) => {
  return fetch("/api/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(messageData)
  });
}

export const getNotifications = (token) => {
  return fetch("/api/notifications", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const markNotificationRead = (notificationId, token) => {
  return fetch(`/api/notifications/${notificationId}/read`, {
    method: "PUT",
    headers: { authorization: `Bearer ${token}` },
  });
}

export const checkout = (paymentData, token) => {
  return fetch("/api/payments/checkout", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(paymentData)
  });
}

export const getRecommendations = (token) => {
  return fetch("/api/recommendations", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const getTrainerEarnings = (token) => {
  return fetch("/api/trainer/earnings", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const getTrainerWithdrawals = (token) => {
  return fetch("/api/trainer/withdrawals", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const requestWithdrawal = (amount, token) => {
  return fetch("/api/trainer/withdrawals", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ amount })
  });
}

export const uploadDocument = (formData, token) => {
  return fetch("/api/trainer/documents", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
    },
    body: formData
  });
}

export const getDocuments = (token) => {
  return fetch("/api/trainer/documents", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const deleteDocument = (fileName, token) => {
  return fetch(`/api/trainer/documents/${fileName}`, {
    method: "DELETE",
    headers: { authorization: `Bearer ${token}` },
  });
}

export const getInvoices = (token) => {
  return fetch("/api/invoices", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const getTrainerInvoices = (token) => {
  return fetch("/api/invoices/trainer", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const createReminder = (reminderData, token) => {
  return fetch("/api/reminders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(reminderData)
  });
}

export const getReminders = (token) => {
  return fetch("/api/reminders", {
    headers: { authorization: `Bearer ${token}` },
  });
}

export const deleteReminder = (reminderId, token) => {
  return fetch(`/api/reminders/${reminderId}`, {
    method: "DELETE",
    headers: { authorization: `Bearer ${token}` },
  });
}

export const toggleReminder = (reminderId, token) => {
  return fetch(`/api/reminders/${reminderId}/toggle`, {
    method: "PUT",
    headers: { authorization: `Bearer ${token}` },
  });
}

export const fileDispute = (disputeData, token) => {
  return fetch("/api/disputes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(disputeData)
  });
}

export const getUserDisputes = (token) => {
  return fetch("/api/disputes", {
    headers: { authorization: `Bearer ${token}` },
  });
}
