const appointmentEvents = require('../events/appointmentEvents');
const User = require('../models/User');

let isRegistered = false;

const registerAppointmentListeners = () => {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  appointmentEvents.on('appointment-booked', (appointmentDetails) => {
    setImmediate(() => {
      console.log(
        `[REMINDER] start appointmentNo=${appointmentDetails.appointmentNo} doctor="${appointmentDetails.doctorName}" date=${appointmentDetails.date} slot=${appointmentDetails.timeSlot}`
      );

      setTimeout(async () => {
        try {
          let phoneLabel = 'N/A';
          if (appointmentDetails.patientId) {
            const patient = await User.findById(appointmentDetails.patientId)
              .select('phone')
              .lean();
            if (patient && patient.phone) {
              phoneLabel = patient.phone;
            }
          }

          console.log(
            `[REMINDER] done appointmentNo=${appointmentDetails.appointmentNo} phone=${phoneLabel}`
          );
        } catch (error) {
          console.error(
            `[REMINDER ERROR] Failed to send reminder: ${error.message}`
          );
        }
      }, 2000);
    });
  });
};

module.exports = registerAppointmentListeners;
