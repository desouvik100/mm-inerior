'use strict';

const Lead         = require('../models/Lead');
const Service      = require('../models/Service');
const Project      = require('../models/Project');
const SiteVisit    = require('../siteVisits/models/SiteVisit');
const WhatsAppLead = require('../leads/models/WhatsAppLead');

// ---------------------------------------------------------------------------
// GET /api/v1/dashboard
// Protected (verifyToken) — returns aggregated KPIs and Power BI-style chart data.
// ---------------------------------------------------------------------------

/**
 * getDashboardData
 *
 * Concurrently fetches real MongoDB aggregations for KPIs, pie/donut breakdowns,
 * monthly trend series (website vs WhatsApp leads), and recent leads.
 */
const getDashboardData = async (req, res, next) => {
  try {
    const parsedYear = parseInt(req.query.year, 10);
    const currentYear = Number.isInteger(parsedYear) && parsedYear >= 2020 && parsedYear <= 2100
      ? parsedYear
      : new Date().getFullYear();

    const yearStart = new Date(`${currentYear}-01-01T00:00:00.000Z`);
    const yearEnd   = new Date(`${currentYear + 1}-01-01T00:00:00.000Z`);

    const [
      totalLeads,
      totalServices,
      totalProjects,
      totalWhatsAppLeads,
      pendingSiteVisits,
      totalSiteVisits,
      leadsByStatus,
      leadsByService,
      leadsByType,
      whatsappByStatus,
      whatsappByPriority,
      siteVisitsByStatus,
      monthlyLeadsRaw,
      monthlyWhatsAppRaw,
      recentLeads,
    ] = await Promise.all([
      Lead.countDocuments(),
      Service.countDocuments({ isActive: true }),
      Project.countDocuments(),
      WhatsAppLead.countDocuments(),
      SiteVisit.countDocuments({ status: 'Pending' }),
      SiteVisit.countDocuments(),

      Lead.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      Lead.aggregate([
        {
          $group: {
            _id: {
              $cond: [
                { $and: [{ $ne: ['$serviceType', ''] }, { $ne: ['$serviceType', null] }] },
                '$serviceType',
                { $ifNull: ['$type', 'general'] },
              ],
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      Lead.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),

      WhatsAppLead.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      WhatsAppLead.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),

      SiteVisit.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      Lead.aggregate([
        { $match: { createdAt: { $gte: yearStart, $lt: yearEnd } } },
        { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, month: '$_id', count: 1 } },
      ]),

      WhatsAppLead.aggregate([
        { $match: { createdAt: { $gte: yearStart, $lt: yearEnd } } },
        { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, month: '$_id', count: 1 } },
      ]),

      Lead.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const monthlyLeadsMap    = new Map(monthlyLeadsRaw.map((m) => [m.month, m.count]));
    const monthlyWhatsAppMap = new Map(monthlyWhatsAppRaw.map((m) => [m.month, m.count]));

    const monthlyLeads = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const webCount = monthlyLeadsMap.get(month) ?? 0;
      const waCount  = monthlyWhatsAppMap.get(month) ?? 0;
      return {
        month,
        count: webCount,
        whatsappCount: waCount,
        total: webCount + waCount,
      };
    });

    return res.status(200).json({
      year: currentYear,
      totalLeads,
      totalServices,
      totalProjects,
      totalWhatsAppLeads,
      pendingSiteVisits,
      totalSiteVisits,
      leadsByStatus,
      leadsByService,
      leadsByType,
      whatsappByStatus,
      whatsappByPriority,
      siteVisitsByStatus,
      monthlyLeads,
      recentLeads,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardData };
