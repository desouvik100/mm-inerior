'use strict';

const Lead       = require('../models/Lead');
const Service    = require('../models/Service');
const Project    = require('../models/Project');
const SiteVisit  = require('../../siteVisits/models/SiteVisit');
const WhatsAppLead = require('../../leads/models/WhatsAppLead');

// ---------------------------------------------------------------------------
// GET /api/v1/dashboard
// Protected (verifyToken) — returns aggregated KPIs and chart data.
// ---------------------------------------------------------------------------

/**
 * getDashboardData
 *
 * Concurrently fetches:
 *   - totalLeads    : total number of lead documents
 *   - totalServices : number of active services (isActive = true)
 *   - totalProjects : total number of project documents
 *   - leadsByStatus : lead counts grouped by status
 *   - monthlyLeads  : lead counts grouped by month for the current calendar year
 *   - recentLeads   : 5 most recently created leads
 *
 * 200: { totalLeads, totalServices, totalProjects, leadsByStatus, monthlyLeads, recentLeads }
 */
const getDashboardData = async (req, res, next) => {
  try {
    const currentYear = new Date().getFullYear();

    const [
      totalLeads,
      totalServices,
      totalProjects,
      totalWhatsAppLeads,
      pendingSiteVisits,
      leadsByStatus,
      monthlyLeadsRaw,
      recentLeads,
    ] = await Promise.all([
      // 1. Total leads
      Lead.countDocuments(),

      // 2. Active services only
      Service.countDocuments({ isActive: true }),

      // 3. Total projects
      Project.countDocuments(),

      // 4. Total WhatsApp leads
      WhatsAppLead.countDocuments(),

      // 5. Pending site visits
      SiteVisit.countDocuments({ status: 'Pending' }),

      // 6. Leads grouped by status
      Lead.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // 7. Monthly leads for the current calendar year
      Lead.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(`${currentYear}-01-01T00:00:00.000Z`),
              $lt:  new Date(`${currentYear + 1}-01-01T00:00:00.000Z`),
            },
          },
        },
        {
          $group: {
            _id:   { $month: '$createdAt' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id:   0,
            month: '$_id',
            count: 1,
          },
        },
      ]),

      // 8. 5 most recent leads
      Lead.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    // Normalise monthlyLeads to always include all 12 months (missing months = 0)
    const monthlyLeadsMap = new Map(monthlyLeadsRaw.map((m) => [m.month, m.count]));
    const monthlyLeads = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      count: monthlyLeadsMap.get(i + 1) ?? 0,
    }));

    return res.status(200).json({
      totalLeads,
      totalServices,
      totalProjects,
      totalWhatsAppLeads,
      pendingSiteVisits,
      leadsByStatus,
      monthlyLeads,
      recentLeads,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardData };
