import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ModalDialog } from '../ModalDialog';
import { BlogPicture } from '../blocks/BlogPicture';
import { BlogIframeTabs } from '../blocks/BlogIframeTabs';

describe('ModalDialog', () => {
  it('opens a native <dialog open> with accessible name, handles Escape, and restores focus', () => {
    const Harness: React.FC<{ dismissible?: boolean }> = ({ dismissible = true }) => {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Dialog
          </button>
          <ModalDialog
            open={open}
            onClose={() => setOpen(false)}
            dismissible={dismissible}
            ariaLabel="Example Dialog"
          >
            <button type="button" onClick={() => setOpen(false)}>
              Close Inner
            </button>
          </ModalDialog>
        </div>
      );
    };

    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Open Dialog' });
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Example Dialog' });
    expect(dialog.tagName).toBe('DIALOG');
    expect(dialog).toHaveAttribute('open');
    expect(dialog.contains(document.activeElement)).toBe(true);

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('prevents cancel dismissal when dismissible is false', () => {
    const onClose = vi.fn();
    render(
      <ModalDialog open={true} onClose={onClose} dismissible={false} ariaLabel="Locked Dialog">
        <button type="button">Action</button>
      </ModalDialog>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Locked Dialog' });
    const cancelEvent = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancelEvent);

    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('BlogPicture accessibility', () => {
  it('uses a semantic button trigger, opens a named native dialog, closes on Escape, and restores focus', () => {
    render(
      <BlogPicture
        data={{
          src: '/content/assets/cilium-vault-architecture.svg',
          alt: 'Cilium Architecture',
          caption: 'Figure 1: Wire-level proxy architecture',
        }}
      />,
    );

    const trigger = screen.getByRole('button', { name: /Zoom image: Cilium Architecture/i });
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', {
      name: /Zoomed image: Figure 1: Wire-level proxy architecture/i,
    });
    expect(dialog.tagName).toBe('DIALOG');
    expect(dialog).toHaveAttribute('open');

    const closeBtn = screen.getByRole('button', { name: 'Close zoomed image' });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes lightbox when activating the close button and restores focus to trigger', () => {
    render(
      <BlogPicture
        data={{
          src: '/content/assets/cilium-vault-architecture.svg',
          alt: 'Cilium Architecture',
        }}
      />,
    );

    const trigger = screen.getByRole('button', { name: /Zoom image: Cilium Architecture/i });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: /Zoomed image: Cilium Architecture/i });
    expect(dialog).toHaveAttribute('open');

    fireEvent.click(screen.getByRole('button', { name: 'Close zoomed image' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });
});

describe('BlogIframeTabs fullscreen modal', () => {
  it('opens fullscreen inside a named native <dialog>, keeps controls reachable, and restores focus on exit', () => {
    render(
      <BlogIframeTabs
        data={{
          mountStrategy: 'click-or-center',
          height: '480px',
          tabs: [
            {
              id: 'sim-a',
              label: 'Packet Simulator',
              src: '/content/demos/hubble-flow-sim.html',
            },
            {
              id: 'sim-b',
              label: 'Policy Matrix',
              src: '/content/demos/policy-matrix.html',
            },
          ],
        }}
      />,
    );

    const fullscreenBtn = screen.getByRole('button', { name: 'Fullscreen' });
    fullscreenBtn.focus();
    expect(document.activeElement).toBe(fullscreenBtn);

    fireEvent.click(fullscreenBtn);

    const dialog = screen.getByRole('dialog', { name: /Packet Simulator \(Fullscreen\)/i });
    expect(dialog.tagName).toBe('DIALOG');
    expect(dialog).toHaveAttribute('open');
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Tab switching and Exit Fullscreen inside the dialog remain accessible
    const exitBtn = screen.getByRole('button', { name: 'Exit Fullscreen' });
    expect(dialog.contains(exitBtn)).toBe(true);

    // Escape closes fullscreen and returns focus to the fullscreen toggle button
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(fullscreenBtn);

    // Exit Fullscreen button also closes and restores focus
    fireEvent.click(fullscreenBtn);
    expect(screen.getByRole('dialog')).toHaveAttribute('open');
    fireEvent.click(screen.getByRole('button', { name: 'Exit Fullscreen' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(fullscreenBtn);
  });
});
