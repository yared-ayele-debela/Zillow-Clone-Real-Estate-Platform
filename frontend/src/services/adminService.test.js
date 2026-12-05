import api from './api';
import adminService from './adminService';

jest.mock('./api', () => ({
  put: jest.fn(),
  post: jest.fn(),
}));

test('site settings update omits existing logo and favicon URLs when no files are uploaded', async () => {
  api.put.mockResolvedValue({ data: { message: 'Site settings saved successfully' } });

  await adminService.updateSiteSettings({
    site_name: 'Homes',
    site_description: 'Property listings',
    primary_color: '#3da44e',
    theme_mode: 'system',
    theme_radius: 'medium',
    theme_font: 'inter',
    maintenance_mode: false,
    allow_registration: true,
    require_email_verification: true,
    logo: 'https://example.test/logo.png',
    favicon: 'https://example.test/favicon.png',
  });

  expect(api.put).toHaveBeenCalledWith('/admin/settings/site', {
    site_name: 'Homes',
    site_description: 'Property listings',
    primary_color: '#3da44e',
    theme_mode: 'system',
    theme_radius: 'medium',
    theme_font: 'inter',
    maintenance_mode: false,
    allow_registration: true,
    require_email_verification: true,
  });
});
