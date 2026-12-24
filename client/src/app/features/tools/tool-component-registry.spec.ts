import { TOOL_COMPONENTS, loadToolComponent } from './tool-component-registry';

describe('tool-component-registry', () => {
  it('maps every registered tool slug to a loadable component', async () => {
    for (const slug of Object.keys(TOOL_COMPONENTS)) {
      const component = await loadToolComponent(slug);
      expect(component, `component for "${slug}"`).toBeTruthy();
    }
  });

  it('resolves null for an unregistered slug', async () => {
    expect(await loadToolComponent('not-a-tool')).toBeNull();
  });

  it('reuses the cached component on repeated loads', async () => {
    const first = await loadToolComponent('digital-clock');
    const second = await loadToolComponent('digital-clock');
    expect(first).toBe(second);
  });
});
