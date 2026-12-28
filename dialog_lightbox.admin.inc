<?php
/**
 * @file
 * Switches a site's image displays from Colorbox or Glightbox.
 */

/**
 * Returns the lightbox modules a site can be switched from.
 *
 * @return array
 *   Names keyed by module, which is also the name of the image formatter.
 */
function _dialog_lightbox_sources() {
  return array(
    'colorbox' => 'Colorbox',
    'glightbox' => 'Glightbox',
  );
}

/**
 * Converts every Colorbox or Glightbox image formatter in some configuration.
 *
 * Fields, Views, layouts and file displays store a formatter in slightly
 * different shapes, so this looks for the shape rather than for a location.
 *
 * @param array $data
 *   The configuration, changed in place.
 * @param array $found
 *   Filled in with the 'sources' converted, as names keyed by module, and the
 *   'notes' about settings that could not be kept.
 *
 * @return int
 *   The number of formatters converted.
 */
function _dialog_lightbox_convert_data(array &$data, array &$found = array()) {
  $count = 0;

  foreach (_dialog_lightbox_sources() as $source => $name) {
    $file_source = 'file_field_' . $source;
    // Field instances and Views.
    if (($data['type'] ?? NULL) === $source && is_array($data['settings'] ?? NULL)) {
      $old = $data['settings'];
      $data['type'] = 'dialog_lightbox';
      $data['settings'] = _dialog_lightbox_convert_settings($source, $old);
      if (isset($data['module'])) {
        $data['module'] = 'dialog_lightbox';
      }
    }
    // Field blocks in layouts.
    elseif (($data['formatter'] ?? NULL) === $source) {
      $old = (array) ($data['formatter_settings'] ?? array());
      $data['formatter'] = 'dialog_lightbox';
      $data['formatter_settings'] = _dialog_lightbox_convert_settings($source, $old);
    }
    // File displays, which keep settings for each formatter.
    elseif (($data['formatter'] ?? NULL) === $file_source) {
      $old = (array) ($data['settings'][$file_source] ?? array());
      $data['formatter'] = 'file_field_dialog_lightbox';
      $data['settings']['file_field_dialog_lightbox'] = _dialog_lightbox_convert_settings($source, $old);
      unset($data['settings'][$file_source]);
    }
    else {
      continue;
    }

    $count++;
    $found['sources'][$source] = $name;
    if ($source == 'glightbox' && ($note = _dialog_lightbox_glightbox_note($old))) {
      $found['notes'][$note] = $note;
    }
  }

  foreach ($data as &$value) {
    if (is_array($value)) {
      $count += _dialog_lightbox_convert_data($value, $found);
    }
  }

  return $count;
}

/**
 * Translates the formatter settings of another lightbox module.
 *
 * @param string $source
 *   The module the settings are from.
 * @param array $old
 *   Its formatter settings.
 *
 * @return array
 *   Settings for the Dialog Lightbox formatter.
 */
function _dialog_lightbox_convert_settings($source, array $old) {
  $defaults = field_info_formatter_settings('dialog_lightbox');
  $new = array();

  if ($source == 'glightbox') {
    $new['image_style'] = $old['glightbox_image_style_content'] ?? '';
    $new['lightbox_style'] = $old['glightbox_image_style_lightbox'] ?? '';
    $new['gallery'] = 'none';
    if (!empty($old['glightbox_gallery_mode'])) {
      $new['gallery'] = empty($old['glightbox_gallery_id']) ? 'page' : 'custom';
      $new['gallery_custom'] = $old['glightbox_gallery_id'] ?? '';
    }
    $new['caption'] = _dialog_lightbox_glightbox_caption($old);
  }
  else {
    $map = array(
      'colorbox_node_style' => 'image_style',
      'colorbox_node_style_first' => 'first_image_style',
      'colorbox_image_style' => 'lightbox_style',
      'colorbox_gallery' => 'gallery',
      'colorbox_gallery_custom' => 'gallery_custom',
      'colorbox_caption' => 'caption',
      'colorbox_caption_custom' => 'caption_custom',
      'colorbox_multivalue_index' => 'multivalue_index',
    );
    foreach ($map as $old_key => $new_key) {
      if (isset($old[$old_key])) {
        $new[$new_key] = $old[$old_key];
      }
    }
  }

  // Keep settings that other modules added to the display, but not leftovers
  // from an earlier format that happen to share a name with one of ours.
  $ours = dialog_lightbox_field_formatter_info()['dialog_lightbox']['settings'];
  foreach ($old as $key => $value) {
    if (strpos($key, $source . '_') !== 0 && !array_key_exists($key, $ours)) {
      $new[$key] = $value;
    }
  }

  return $new + $defaults;
}

/**
 * Returns the caption setting closest to a Glightbox title and description.
 *
 * @param array $old
 *   Glightbox formatter settings.
 *
 * @return string
 *   A Dialog Lightbox caption setting.
 */
function _dialog_lightbox_glightbox_caption(array $old) {
  $sources = array(
    '' => 'none',
    'alt_tag' => 'alt',
    'title_tag' => 'title',
    'node_title' => 'node_title',
  );
  $text = ($old['glightbox_title_src'] ?? '') ?: ($old['glightbox_description_src'] ?? '');

  // Glightbox can also take its text from another field.
  return $sources[$text] ?? 'auto';
}

/**
 * Describes any caption text that a switch from Glightbox would change.
 *
 * @param array $old
 *   Glightbox formatter settings.
 *
 * @return string
 *   The note, or an empty string if the caption is kept.
 */
function _dialog_lightbox_glightbox_note(array $old) {
  if (_dialog_lightbox_glightbox_caption($old) == 'auto') {
    return t('The caption came from another field, so will be set to Automatic.');
  }
  if (!empty($old['glightbox_title_src']) && !empty($old['glightbox_description_src'])) {
    return t('The description will not be shown, only the title.');
  }
  return '';
}

/**
 * Checks whether any value in a piece of configuration mentions a source.
 *
 * @param mixed $data
 *   The configuration.
 *
 * @return bool
 *   TRUE if it does. Setting names are ignored.
 */
function _dialog_lightbox_mentions_source($data) {
  if (is_array($data)) {
    foreach ($data as $value) {
      if (_dialog_lightbox_mentions_source($value)) {
        return TRUE;
      }
    }
    return FALSE;
  }
  return is_string($data) && preg_match('/colorbox|glightbox/i', $data);
}

/**
 * Finds the configuration that uses Colorbox or Glightbox.
 *
 * @return array
 *   An array containing:
 *   - convert: Converted configuration, ready to save, keyed by config name.
 *     Each has 'kind', 'label', 'from', 'notes', 'count' and 'data'.
 *   - other: Uses that cannot be converted, as 'kind' and 'label' arrays keyed
 *     by config name.
 */
function _dialog_lightbox_scan() {
  $kinds = array(
    'field.instance.' => t('Field'),
    'views.view.' => t('View'),
    'layout.' => t('Layout'),
    'file_display.' => t('File display'),
    'block.' => t('Block'),
  );
  $found = array('convert' => array(), 'other' => array());

  foreach ($kinds as $prefix => $kind) {
    foreach (config_get_names_with_prefix($prefix) as $name) {
      $data = config($name)->get();
      if (!is_array($data)) {
        continue;
      }
      if ($prefix == 'field.instance.') {
        $label = $data['entity_type'] . ' / ' . $data['bundle'] . ' / ' . $data['label'];
      }
      else {
        $label = $data['human_name'] ?? $data['title'] ?? $data['label'] ?? $data['type'] ?? $name;
      }
      $row = array(
        'kind' => $kind,
        'label' => is_string($label) && $label !== '' ? $label : $name,
      );

      $details = array();
      if ($count = _dialog_lightbox_convert_data($data, $details)) {
        // The same as saving in the Views UI: a view that came with a module is
        // now overridden, and can be reverted.
        if ($prefix == 'views.view.' && !empty($data['module'])) {
          $data['storage'] = VIEWS_STORAGE_OVERRIDE;
        }
        $found['convert'][$name] = $row + array(
          'from' => implode(', ', $details['sources']),
          'notes' => $details['notes'] ?? array(),
          'count' => $count,
          'data' => $data,
        );
      }
      if (_dialog_lightbox_mentions_source($data)) {
        $found['other'][$name] = $row;
      }
    }
  }

  $widget = module_exists('uc_product') ? config_get('uc_product.settings', 'uc_product_image_widget') : NULL;
  if ($widget && isset(_dialog_lightbox_sources()[$widget])) {
    $data = config('uc_product.settings')->get();
    $data['uc_product_image_widget'] = 'dialog_lightbox';
    $found['convert']['uc_product.settings'] = array(
      'kind' => t('Ubercart'),
      'label' => t('Product images'),
      'from' => _dialog_lightbox_sources()[$widget],
      'notes' => array(),
      'count' => 1,
      'data' => $data,
    );
  }

  return $found;
}

/**
 * Counts the content that mentions Colorbox or Glightbox in a text field.
 *
 * @return array
 *   Numbers of field values, keyed by field name.
 */
function _dialog_lightbox_scan_text() {
  $counts = array();
  $text_types = array('text', 'text_long', 'text_with_summary');
  foreach (field_info_fields() as $field_name => $field) {
    if (!in_array($field['type'], $text_types) || $field['storage']['type'] != 'field_sql_storage') {
      continue;
    }
    $column = 'f.' . _field_sql_storage_columnname($field_name, 'value');
    $mentions = db_or();
    foreach (array_keys(_dialog_lightbox_sources()) as $source) {
      $mentions->condition($column, '%' . db_like($source) . '%', 'LIKE');
    }
    $count = db_select(_field_sql_storage_tablename($field), 'f')
      ->condition($mentions)
      ->condition('f.deleted', 0)
      ->countQuery()
      ->execute()
      ->fetchField();
    if ($count) {
      $counts[$field_name] = (int) $count;
    }
  }

  return $counts;
}

/**
 * Lists what would stop working if the other modules were turned off.
 *
 * @param array $other
 *   Configuration that cannot be converted, from _dialog_lightbox_scan().
 *
 * @return array
 *   HTML list items.
 */
function _dialog_lightbox_blockers(array $other) {
  $items = array();

  foreach ($other as $name => $row) {
    $items[] = t('@kind: @label (@name)', array(
      '@kind' => $row['kind'],
      '@label' => $row['label'],
      '@name' => $name,
    ));
  }
  foreach (_dialog_lightbox_scan_text() as $field_name => $count) {
    $items[] = format_plural($count, '1 piece of content mentions Colorbox or Glightbox in the text field @field.', '@count pieces of content mention Colorbox or Glightbox in the text field @field.', array('@field' => $field_name));
  }

  if (module_exists('colorbox')) {
    $config = config('colorbox.settings');
    if ($config->get('colorbox_load')) {
      $items[] = t('"Colorbox load" is on. Links that use it to open YouTube or Vimeo videos, images or pages of this site will open in Dialog Lightbox once Colorbox is off. Links to other sites and to uploaded files will open as ordinary links.');
    }
    if ($config->get('colorbox_inline')) {
      $items[] = t('"Colorbox inline" is on. Links that use it to open part of a page will use Dialog Lightbox once Colorbox is off.');
    }
  }

  $sources = array_filter(_dialog_lightbox_sources(), 'module_exists', ARRAY_FILTER_USE_KEY);
  $modules = $sources ? system_rebuild_module_data() : array();
  foreach ($sources as $source => $name) {
    foreach (array_keys($modules[$source]->required_by ?? array()) as $dependent) {
      if (module_exists($dependent)) {
        $items[] = t('The module %module needs @source, so @source cannot be turned off while it is on.', array(
          '%module' => $modules[$dependent]->info['name'],
          '@source' => $name,
        ));
      }
    }
  }

  return $items;
}

/**
 * Form constructor for switching from Colorbox or Glightbox.
 *
 * @see dialog_lightbox_convert_form_submit()
 *
 * @ingroup forms
 */
function dialog_lightbox_convert_form($form, &$form_state) {
  $found = _dialog_lightbox_scan();

  $form['help'] = array(
    '#type' => 'help',
    '#markup' => t('Dialog Lightbox has no settings of its own. To use it, choose the <em>Dialog Lightbox</em> format for an image field under Manage Displays, or in a View. For images in text, turn on <em>Open images in a lightbox</em> in the text format. If this site uses Colorbox or Glightbox, you can switch its images over here.'),
  );

  if (!$found['convert']) {
    $form['none'] = array(
      '#markup' => '<p>' . t('No image displays use Colorbox or Glightbox.') . '</p>',
    );
  }
  else {
    $options = array();
    foreach ($found['convert'] as $name => $row) {
      $label = check_plain($row['label']);
      foreach ($row['notes'] as $note) {
        $label .= '<br /><em>' . check_plain($note) . '</em>';
      }
      $options[$name] = array(
        'kind' => check_plain($row['kind']),
        'label' => $label,
        'from' => check_plain($row['from']),
        'count' => $row['count'],
        'name' => check_plain($name),
      );
    }
    $intro = t('These image displays use Colorbox or Glightbox. Their image styles and galleries are kept, and so are captions unless noted. There is no undo, so back up the site configuration first.');
    if (module_exists('config') && user_access('synchronize configuration')) {
      $intro .= ' ' . l(t('Export the site configuration'), 'admin/config/development/configuration/full/export');
    }
    $form['intro'] = array(
      '#markup' => '<p>' . $intro . '</p>',
    );
    $form['items'] = array(
      '#type' => 'tableselect',
      '#header' => array(
        'kind' => t('Type'),
        'label' => t('Name'),
        'from' => t('Uses'),
        'count' => t('Displays'),
        'name' => t('Configuration'),
      ),
      '#options' => $options,
      '#default_value' => array_fill_keys(array_keys($options), TRUE),
    );
    $form['actions'] = array('#type' => 'actions');
    $form['actions']['submit'] = array(
      '#type' => 'submit',
      '#value' => t('Switch selected to Dialog Lightbox'),
    );
  }

  if ($blockers = _dialog_lightbox_blockers($found['other'])) {
    $form['blockers'] = array(
      '#theme' => 'item_list',
      '#title' => t('Check before turning Colorbox or Glightbox off'),
      '#items' => $blockers,
      '#weight' => 110,
    );
  }

  return $form;
}

/**
 * Form submission handler for dialog_lightbox_convert_form().
 */
function dialog_lightbox_convert_form_submit($form, &$form_state) {
  // Scanned again so that only current configuration is saved, whatever was
  // submitted and whatever changed since the page was opened.
  $found = _dialog_lightbox_scan();
  $selected = array_intersect_key($found['convert'], array_filter($form_state['values']['items']));

  if (!$selected) {
    backdrop_set_message(t('Nothing was selected, so nothing was changed.'), 'warning');
    return;
  }

  foreach ($selected as $name => $row) {
    config($name)->setData($row['data'])->save();
    watchdog('dialog_lightbox', 'Switched %name from @from to Dialog Lightbox.', array(
      '%name' => $name,
      '@from' => $row['from'],
    ));
  }
  backdrop_flush_all_caches();

  backdrop_set_message(format_plural(count($selected), 'Switched 1 item to Dialog Lightbox.', 'Switched @count items to Dialog Lightbox.'));
}
