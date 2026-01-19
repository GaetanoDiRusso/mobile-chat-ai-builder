# Add Health Status Component

## Description
Add a health status component that displays API health information on the homepage.

## Requirements
- Create a HealthStatus component
- Show status for multiple endpoints
- Use green/red indicators for health state
- Update every 30 seconds
- Handle loading and error states

## Target Files
- app/src/components/HealthStatus.tsx
- app/src/components/HealthStatus.module.css

## Examples

The component should look something like:

```tsx
<HealthStatus
  endpoints={['/api/health', '/api/status']}
  refreshInterval={30000}
/>
```

Display format:
- ✅ /api/health - OK (45ms)
- ❌ /api/status - Error

