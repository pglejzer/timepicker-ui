import type { CoreState } from './CoreState';
import type { EventEmitter, TimepickerEventMap } from '../utils/EventEmitter';
import AnimationManager from '../managers/AnimationManager';
import ModalManager from '../managers/ModalManager';
import ConfigManager from '../managers/ConfigManager';
import ThemeManager from '../managers/ThemeManager';
import ValidationManager from '../managers/ValidationManager';
import EventManager from '../managers/EventManager';
import ClockManager from '../managers/ClockManager';
import ClearButtonManager from '../managers/ClearButtonManager';
import { PluginRegistry, type Plugin, type PluginManager } from '../core/PluginRegistry';

export class Managers {
  public readonly animation: AnimationManager;
  public readonly modal: ModalManager;
  public readonly config: ConfigManager;
  public readonly theme: ThemeManager;
  public readonly validation: ValidationManager;
  public readonly events: EventManager;
  public readonly clock: ClockManager;
  public readonly clearButton: ClearButtonManager;
  private readonly core: CoreState;
  private readonly emitter: EventEmitter<TimepickerEventMap>;
  private plugins: Map<string, PluginManager> = new Map();
  private isDestroyed = false;

  constructor(core: CoreState, emitter: EventEmitter<TimepickerEventMap>) {
    this.core = core;
    this.emitter = emitter;
    this.animation = new AnimationManager(core, emitter);
    this.modal = new ModalManager(core, emitter);
    this.config = new ConfigManager(core, emitter);
    this.theme = new ThemeManager(core, emitter);
    this.validation = new ValidationManager(core, emitter);
    this.events = new EventManager(core, emitter);
    this.clock = new ClockManager(core, emitter);
    this.clearButton = new ClearButtonManager(core, emitter);

    PluginRegistry.getAll().forEach((plugin) => this.createPlugin(plugin));
  }

  getPlugin<T extends PluginManager>(name: string): T | undefined {
    const existing = this.plugins.get(name);
    if (existing || this.isDestroyed) return existing as T | undefined;

    const plugin = PluginRegistry.get(name);
    return plugin ? (this.createPlugin(plugin) as T) : undefined;
  }

  private createPlugin(plugin: Plugin): PluginManager {
    const manager = plugin.factory(this.core, this.emitter);
    this.plugins.set(plugin.name, manager);
    return manager;
  }

  destroy(): void {
    this.isDestroyed = true;
    this.animation.destroy();
    this.modal.destroy();
    this.config.destroy();
    this.theme.destroy();
    this.validation.destroy();
    this.events.destroy();
    this.clock.destroy();
    this.clearButton.destroy();
    this.plugins.forEach((plugin) => plugin.destroy());
    this.plugins.clear();
  }
}
