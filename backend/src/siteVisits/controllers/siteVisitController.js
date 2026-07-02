'use strict';

const siteVisitService = require('../services/siteVisitService.js');

/**
 * GET /api/site-visits
 * Protected — paginated list with optional filters.
 */
const getSiteVisits = async (req, res, next) => {
  try {
    const { page, limit, status, assignedTo, dateFrom, dateTo } = req.query;
    const { data, pagination } = await siteVisitService.findAll({
      page, limit, status, assignedTo, dateFrom, dateTo,
    });
    return res.status(200).json({ data, pagination });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/site-visits/:id
 * Protected — single site visit detail.
 */
const getSiteVisitById = async (req, res, next) => {
  try {
    const visit = await siteVisitService.findById(req.params.id);
    if (!visit) return res.status(404).json({ message: 'Site visit not found' });
    return res.status(200).json({ data: visit });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/site-visits/:id
 * Protected — update status, requestedDate, notes, assignedTo.
 * Triggers notification when status is set to 'Confirmed'.
 */
const updateSiteVisit = async (req, res, next) => {
  try {
    const visit = await siteVisitService.updateSiteVisit(req.params.id, req.body);
    if (!visit) return res.status(404).json({ message: 'Site visit not found' });
    return res.status(200).json({ data: visit });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/site-visits/:id
 * Protected — permanently delete a site visit record.
 */
const deleteSiteVisit = async (req, res, next) => {
  try {
    const result = await siteVisitService.deleteSiteVisit(req.params.id);
    if (!result) return res.status(404).json({ message: 'Site visit not found' });
    return res.status(200).json({ message: 'Site visit deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSiteVisits, getSiteVisitById, updateSiteVisit, deleteSiteVisit };
