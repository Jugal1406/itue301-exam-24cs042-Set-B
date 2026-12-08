const Doctor = require('../models/Doctor');

const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find()
      .select('name specialization consultationFee isAvailable')
      .lean();

    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    return next(error);
  }
};

const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    return res.status(200).json({
      success: true,
      message: `Doctor availability updated to ${doctor.isAvailable}.`,
      doctor: {
        _id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
        consultationFee: doctor.consultationFee,
        isAvailable: doctor.isAvailable,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDoctors, toggleDoctorAvailability };
