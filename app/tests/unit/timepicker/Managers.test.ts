import { Managers } from '../../../src/timepicker/Managers';
import { CoreState } from '../../../src/timepicker/CoreState';
import { EventEmitter, type TimepickerEventMap } from '../../../src/utils/EventEmitter';
import { DEFAULT_OPTIONS } from '../../../src/utils/options/defaults';
import { PluginRegistry, type Plugin, type PluginManager } from '../../../src/core/PluginRegistry';

describe('Managers', () => {
  let coreState: CoreState;
  let emitter: EventEmitter<TimepickerEventMap>;
  let managers: Managers;
  let mockElement: HTMLElement;

  beforeEach(() => {
    mockElement = document.createElement('div');
    mockElement.innerHTML = '<input type="text" />';
    document.body.appendChild(mockElement);

    coreState = new CoreState(mockElement, DEFAULT_OPTIONS, 'test-instance-id');
    emitter = new EventEmitter();
    managers = new Managers(coreState, emitter);
  });

  afterEach(() => {
    managers.destroy();
    document.body.innerHTML = '';
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create instance with CoreState and EventEmitter', () => {
      expect(managers).toBeInstanceOf(Managers);
    });
  });

  describe('manager accessors', () => {
    it('should provide access to modal manager', () => {
      expect(managers.modal).toBeDefined();
    });

    it('should provide access to clock manager', () => {
      expect(managers.clock).toBeDefined();
    });

    it('should provide access to animation manager', () => {
      expect(managers.animation).toBeDefined();
    });

    it('should provide access to config manager', () => {
      expect(managers.config).toBeDefined();
    });

    it('should provide access to theme manager', () => {
      expect(managers.theme).toBeDefined();
    });

    it('should provide access to validation manager', () => {
      expect(managers.validation).toBeDefined();
    });

    it('should provide access to events manager', () => {
      expect(managers.events).toBeDefined();
    });
  });

  describe('destroy', () => {
    it('should not throw on destroy', () => {
      expect(() => managers.destroy()).not.toThrow();
    });
  });

  describe('getPlugin', () => {
    const createFakePlugin = (
      name: string,
    ): { plugin: Plugin; factory: jest.Mock<PluginManager, []>; manager: PluginManager } => {
      const manager: PluginManager = { init: jest.fn(), destroy: jest.fn() };
      const factory = jest.fn<PluginManager, []>(() => manager);
      return { plugin: { name, factory }, factory, manager };
    };

    it('returns undefined for a name that is not registered', () => {
      expect(managers.getPlugin('get-plugin-unknown')).toBeUndefined();
    });

    it('creates a plugin registered after construction on first access', () => {
      const { plugin, factory, manager } = createFakePlugin('get-plugin-late');
      PluginRegistry.register(plugin);

      expect(managers.getPlugin('get-plugin-late')).toBe(manager);
      expect(factory).toHaveBeenCalledTimes(1);
      expect(factory).toHaveBeenCalledWith(coreState, emitter);
    });

    it('returns the same instance on later calls without calling the factory again', () => {
      const { plugin, factory } = createFakePlugin('get-plugin-twice');
      PluginRegistry.register(plugin);

      const first = managers.getPlugin('get-plugin-twice');
      const second = managers.getPlugin('get-plugin-twice');

      expect(second).toBe(first);
      expect(factory).toHaveBeenCalledTimes(1);
    });

    it('returns the manager created eagerly for a plugin registered before construction', () => {
      const { plugin, factory, manager } = createFakePlugin('get-plugin-early');
      PluginRegistry.register(plugin);
      const eager = new Managers(coreState, emitter);

      expect(factory).toHaveBeenCalledTimes(1);
      expect(eager.getPlugin('get-plugin-early')).toBe(manager);
      expect(factory).toHaveBeenCalledTimes(1);
      eager.destroy();
    });

    it('destroys a manager that was created late', () => {
      const { plugin, manager } = createFakePlugin('get-plugin-destroy');
      PluginRegistry.register(plugin);
      managers.getPlugin('get-plugin-destroy');

      managers.destroy();

      expect(manager.destroy).toHaveBeenCalled();
    });

    it('does not create a manager after destroy', () => {
      const { plugin, factory } = createFakePlugin('get-plugin-after-destroy');
      managers.destroy();
      PluginRegistry.register(plugin);

      expect(managers.getPlugin('get-plugin-after-destroy')).toBeUndefined();
      expect(factory).not.toHaveBeenCalled();
    });
  });
});

