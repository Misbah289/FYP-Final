const { Job, EmployerProfile } = require('../models');
const { Op } = require('sequelize');

exports.getJobs = async (req, res) => {
  try {
    const {
      q,
      category,
      company,
      location,
      type,
      experienceLevel,
      dateRange,
      page = 1,
      limit = 10
    } = req.query;

    const where = { status: 'active' };

    if (q) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } }
      ];
    }

    if (location) {
      where.location = { [Op.iLike]: `%${location}%` };
    }

    if (type) {
      where.type = type;
    }

    if (experienceLevel) {
      where.experienceLevel = { [Op.iLike]: `%${experienceLevel}%` };
    }

    if (dateRange === 'today') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      where.createdAt = { [Op.gte]: start };
    } else if (dateRange === '24h') {
      const start = new Date(Date.now() - 24 * 60 * 60 * 1000);
      where.createdAt = { [Op.gte]: start };
    } else if (dateRange === 'week') {
      const start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      where.createdAt = { [Op.gte]: start };
    }

    const include = [
      {
        model: EmployerProfile,
        as: 'employer',
        attributes: ['id', 'companyName', 'website'],
        ...(company && { where: { companyName: { [Op.iLike]: `%${company}%` } } })
      }
    ];

    if (category) {
      where.category = { [Op.iLike]: `%${category}%` };
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { rows, count } = await Job.findAndCountAll({
      where,
      include,
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset
    });

    res.json({
      success: true,
      data: rows,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: count,
        totalPages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ success: false, message: 'Error fetching jobs' });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findByPk(id, {
      include: [
        {
          model: EmployerProfile,
          as: 'employer',
          attributes: ['id', 'companyName', 'website']
        }
      ]
    });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    res.json({ success: true, data: job });
  } catch (error) {
    console.error('Error fetching job by id:', error);
    res.status(500).json({ success: false, message: 'Error fetching job' });
  }
};
