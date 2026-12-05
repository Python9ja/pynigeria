// lib/api/django-adapter.js
// Adapter for Django API endpoints.

const DJANGO_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000/api';

export async function importRecapsToDjango(exportData) {
  try {
    const response = await fetch(`${DJANGO_BASE_URL}/admin/recaps/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${process.env.NEXT_PUBLIC_DJANGO_API_TOKEN}`,
      },
      body: JSON.stringify(exportData),
    });

    if (!response.ok) {
      throw new Error(`Django import failed: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Django import error:', error);
    throw error;
  }
}

export async function getRecapFromDjango(token) {
  try {
    const response = await fetch(`${DJANGO_BASE_URL}/recaps/${token}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch recap: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Django fetch error:', error);
    throw error;
  }
}

export async function postRecapEvent(token, eventType, chapter = null) {
  try {
    const response = await fetch(`${DJANGO_BASE_URL}/recap-events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, eventType, chapter }),
    });

    if (!response.ok) {
      throw new Error(`Event post failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Event post error:', error);
    throw error;
  }
}

export async function postOptOut(senderKey) {
  try {
    const response = await fetch(`${DJANGO_BASE_URL}/optout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderKey }),
    });

    if (!response.ok) {
      throw new Error(`Opt-out post failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Opt-out post error:', error);
    throw error;
  }
}

export async function getAdminDashboardData() {
  try {
    const response = await fetch(`${DJANGO_BASE_URL}/admin/recap-status`, {
      headers: {
        'Authorization': `Token ${process.env.NEXT_PUBLIC_DJANGO_API_TOKEN}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Dashboard fetch failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Dashboard fetch error:', error);
    throw error;
  }
}
