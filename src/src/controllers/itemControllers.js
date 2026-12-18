const Item = require('../models/item');
const cloudinary = require('../config/cloudinary');
const { getIO } = require('../config/socket');
const integrationService = require('../services/integrationService');

class ItemControllers {
  uploadBufferToCloudinary(buffer, folder = 'droplive') {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(buffer);
    });
  }

  async getItems(req, res, next) {
    try {
      const items = await Item.find().sort({ createdAt: -1 });
      const quote = await integrationService.fetchDailyQuote();

      res.status(200).json({
        success: true,
        count: items.length,
        quote,
        data: items,
      });
    } catch (error) {
      next(error);
    }
  }

  async createItem(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Please attach an image file',
        });
      }

      console.log('BODY' , req.body) ; 

      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
      if (!title) {
        return res.status(400).json({
          success: false,
          message: 'Title is required',
  });
 }

      const uploaded = await this.uploadBufferToCloudinary(req.file.buffer);
      const quote = await integrationService.fetchDailyQuote();

      const item = await Item.create({
        title: title.trim(),
        description: (description || '').trim(),
        imageUrl: uploaded.secure_url,
        publicId: uploaded.public_id,
      });

      const io = getIO();
      io.emit('item_created', { item, quote });

      res.status(201).json({
        success: true,
        quote,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateItem(req, res, next) {
    try {
      const item = await Item.findById(req.params.id);
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found',
        });
      }

      if (typeof req.body.title === 'string' && req.body.title.trim()) {
        item.title = req.body.title.trim();
      }
      if (typeof req.body.description === 'string') {
        item.description = req.body.description.trim();
      }

      if (req.file) {
        await cloudinary.uploader.destroy(item.publicId);
        const uploaded = await this.uploadBufferToCloudinary(req.file.buffer);
        item.imageUrl = uploaded.secure_url;
        item.publicId = uploaded.public_id;
      }

      await item.save();

      res.status(200).json({
        success: true,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteItem(req, res, next) {
    try {
      const item = await Item.findById(req.params.id);
      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item not found',
        });
      }

      await cloudinary.uploader.destroy(item.publicId);
      await item.deleteOne();

      const io = getIO();
      io.emit('item_deleted', { id: req.params.id });

      res.status(200).json({
        success: true,
        message: 'Item deleted from MongoDB and Cloudinary',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ItemControllers ();